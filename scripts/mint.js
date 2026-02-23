const hre = require("hardhat");

async function main() {
  const tokenAddress = "0x2279B7A0a67DB372996a5FaB50D91eAA73d2eBe6";
  const recipientAddress = "0xbDA5747bFD65F08deb54cb465eB87D40e51B197E";
  
  const Token = await hre.ethers.getContractFactory("Token");
  const token = Token.attach(tokenAddress);

  const [deployer] = await hre.ethers.getSigners();
  
  console.log("Minting 1000 tokens to:", recipientAddress);
  
  const mintAmount = hre.ethers.parseUnits("1000", 18);
  const tx = await token.mint(recipientAddress, mintAmount);
  
  await tx.wait();
  
  console.log("Successfully minted 1000 tokens to", recipientAddress);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
