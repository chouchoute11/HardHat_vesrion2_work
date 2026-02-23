const hre = require("hardhat");

async function main() {
  const tokenAddress = "0x2279B7A0a67DB372996a5FaB50D91eAA73d2eBe6";
  const accountAddress = "0xbDA5747bFD65F08deb54cb465eB87D40e51B197E";
  
  const Token = await hre.ethers.getContractFactory("Token");
  const token = Token.attach(tokenAddress);

  const balance = await token.balanceOf(accountAddress);
  console.log("Balance:", hre.ethers.formatUnits(balance, 18), "tokens");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
