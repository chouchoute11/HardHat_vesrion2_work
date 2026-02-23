const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();

  console.log("Deploying Token contract with account:", deployer.address);

  const Token = await hre.ethers.getContractFactory("Token");
  const token = await Token.deploy();

  await token.waitForDeployment();

  const tokenAddress = await token.getAddress();
  console.log("Token deployed to:", tokenAddress);

  // Mint 1000 tokens (with 18 decimals) to the deployer
  const mintAmount = hre.ethers.parseUnits("1000", 18);
  await token.mint(deployer.address, mintAmount);

  console.log("Minted 1000 tokens to:", deployer.address);
  console.log("\nUpdate your Dapp.jsx with this address:");
  console.log('const tokenAddress = "' + tokenAddress + '";');
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });