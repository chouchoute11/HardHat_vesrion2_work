import { useEffect, useState } from "react";
import { ethers } from "ethers";
import Token from "../../artifacts/contracts/Token.sol/Token.json";

const tokenAddress = "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0";

function Dapp() {
  // Fetch transaction history for the connected wallet
  async function fetchHistory(tokenContract, address, tokenDecimals) {
    try {
      // Get Transfer events where user is sender
  const filterFrom = tokenContract.filters.Transfer(address.toLowerCase(), null);
  const eventsFrom = await tokenContract.queryFilter(filterFrom, 0, "latest");
  // Get Transfer events where user is receiver
  const filterTo = tokenContract.filters.Transfer(null, address.toLowerCase());
  const eventsTo = await tokenContract.queryFilter(filterTo, 0, "latest");
      // Combine and sort
      const allEvents = [...eventsFrom, ...eventsTo].sort((a, b) => b.blockNumber - a.blockNumber);
      // Map to readable format
      const txs = allEvents.map(ev => ({
        from: ev.args[0],
        to: ev.args[1],
        value: ethers.formatUnits(ev.args[2], tokenDecimals),
        hash: ev.transactionHash
      }));
      setHistory(txs);
    } catch (err) {
      console.error("Error fetching history:", err);
    }
  }
  const [history, setHistory] = useState([]);
  const [userAddress, setUserAddress] = useState("");
  const [balance, setBalance] = useState("0");
  const [amount, setAmount] = useState("");
  const [recipient, setRecipient] = useState("");
  const [contract, setContract] = useState(null);
  const [loading, setLoading] = useState(false);
  const [decimals, setDecimals] = useState(18); // default to 18
  const [network, setNetwork] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    connectWallet();

    if (window.ethereum) {
      window.ethereum.on("accountsChanged", () => {
        console.log("Account changed, reconnecting...");
        connectWallet();
      });
      window.ethereum.on("chainChanged", () => window.location.reload());
    }
  }, []);

  async function connectWallet() {
    try {
      setErrorMsg(""); // Reset error
      if (!window.ethereum) {
        setErrorMsg("Please install MetaMask");
        return;
      }

      // Request accounts from MetaMask
      await window.ethereum.request({ method: "eth_requestAccounts" });

      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const address = await signer.getAddress();

      setUserAddress(address);

      // Get network info
      const net = await provider.getNetwork();
      setNetwork("Hardhat Local (" + net.chainId + ")");

      const tokenContract = new ethers.Contract(
        tokenAddress,
        Token.abi,
        signer
      );

      setContract(tokenContract);

      // Fetch decimals
      const tokenDecimals = await tokenContract.decimals();
      setDecimals(Number(tokenDecimals));
      console.log("Token decimals:", tokenDecimals);

      const userBalance = await tokenContract.balanceOf(address);
      console.log("Raw balance:", userBalance.toString());
      // Format balance for display
      const formattedBalance = ethers.formatUnits(userBalance, tokenDecimals);
      console.log("Formatted balance:", formattedBalance);
      setBalance(formattedBalance);

      // Fetch transaction history
      fetchHistory(tokenContract, address, tokenDecimals);
    } catch (error) {
      setErrorMsg(error.shortMessage || error.message || "Wallet connection error");
      console.error("Wallet connection error:", error);
    }
  }

  async function transferTokens() {
    try {
      setErrorMsg("");
      if (!contract) {
        alert("Wallet not connected");
        return;
      }

      // Trim spaces
      const cleanRecipient = recipient.trim();

      // Strict validation
      if (!ethers.isAddress(cleanRecipient)) {
        alert("Invalid recipient address");
        return;
      }

      if (!amount || Number(amount) <= 0) {
        alert("Invalid amount");
        return;
      }

      // Parse amount to smallest unit
      const parsedAmount = ethers.parseUnits(amount, decimals);

      const tx = await contract.transfer(cleanRecipient, parsedAmount);

      await tx.wait();

      const updatedBalance = await contract.balanceOf(userAddress);
      setBalance(ethers.formatUnits(updatedBalance, decimals));
      // Update transaction history after transfer
      fetchHistory(contract, userAddress, decimals);
      setRecipient("");
      setAmount("");
    } catch (error) {
      setErrorMsg(error.shortMessage || error.message || "Transfer error");
      console.error("Transfer error:", error);
      alert(error.shortMessage || error.message);
    }
  }

  return (
    <div style={{
      minHeight: "100vh",
      background: "#181818",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      position: "relative",
      overflow: "hidden"
    }}>
      <img
        src="/me.png"
        alt="background"
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: "100vw",
          height: "100vh",
          objectFit: "cover",
          zIndex: 0,
          opacity: 0.25
        }}
      />
      <div style={{ background: "#232323", borderRadius: "16px", boxShadow: "0 4px 24px #0006", padding: "32px", width: "420px", maxWidth: "90vw", position: "relative", zIndex: 1 }}>
        <h2 style={{ color: "#fff", marginBottom: "24px", textAlign: "center" }}>Token DApp</h2>
        {errorMsg && (
          <div style={{ color: "#ff5252", marginBottom: "16px", fontWeight: "bold" }}>
            {errorMsg}
          </div>
        )}
        <div style={{ marginBottom: "16px", color: "#eee" }}>
          <strong>Network:</strong> <span style={{ color: "#90caf9" }}>{network}</span>
        </div>
        <div style={{ marginBottom: "16px", color: "#eee" }}>
          <strong>Your Address:</strong>
          <div style={{ wordBreak: "break-all", fontSize: "14px", color: "#bdbdbd" }}>{userAddress}</div>
        </div>
        <div style={{ marginBottom: "16px", color: "#eee" }}>
          <strong>Your Balance:</strong> <span style={{ color: "#90caf9" }}>{balance}</span>
        </div>
        <div style={{ marginBottom: "24px" }}>
          <strong style={{ color: "#fff" }}>Transaction History:</strong>
          <ul style={{ background: "#222", borderRadius: "8px", padding: "12px", color: "#bdbdbd", fontSize: "14px", maxHeight: "120px", overflowY: "auto" }}>
            {history.length === 0 && <li>No transactions found.</li>}
            {history.map((tx, idx) => (
              <li key={tx.hash} style={{ marginBottom: "6px" }}>
                <span style={{ color: "#ffb300" }}>From:</span> {tx.from}<br />
                <span style={{ color: "#43a047" }}>To:</span> {tx.to}<br />
                <span style={{ color: "#90caf9" }}>Amount:</span> {tx.value}
              </li>
            ))}
          </ul>
        </div>
        <input
          type="text"
          placeholder="Recipient address"
          value={recipient}
          onChange={(e) => setRecipient(e.target.value)}
          style={{ display: "block", marginBottom: "12px", width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #333", background: "#222", color: "#fff" }}
        />
        <input
          type="number"
          placeholder="Amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          style={{ display: "block", marginBottom: "18px", width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #333", background: "#222", color: "#fff" }}
        />
        <button
          onClick={transferTokens}
          disabled={loading}
          style={{ width: "100%", padding: "12px", borderRadius: "8px", background: loading ? "#555" : "#1976d2", color: "#fff", fontWeight: "bold", fontSize: "16px", border: "none", cursor: loading ? "not-allowed" : "pointer", transition: "background 0.2s" }}
        >
          {loading ? "Sending..." : "Send Tokens"}
        </button>
      </div>
    </div>
  );
}

export default Dapp;