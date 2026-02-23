const { expect } = require("chai");

describe("Token contract", function () {
  let Token, token, owner, addr1, addr2;

  beforeEach(async function () {
    Token = await ethers.getContractFactory("Token");
    [owner, addr1, addr2] = await ethers.getSigners();
    token = await Token.deploy();
    await token.waitForDeployment();
  });

  it("Should assign all tokens to the owner", async function () {
    const ownerBalance = await token.balanceOf(owner.address);
    const totalSupply = await token.totalSupply();
    expect(ownerBalance).to.equal(totalSupply);
  });

  it("Should transfer tokens between accounts", async function () {
    await token.transfer(addr1.address, 10);
    const addr1Balance = await token.balanceOf(addr1.address);
    expect(addr1Balance).to.equal(10);
  });

  it("Should fail if sender doesn’t have enough tokens", async function () {
    await expect(token.connect(addr1).transfer(addr2.address, 1)).to.be.reverted;
  });

  it("Should only allow whole tokens (no decimals)", async function () {
    await expect(token.transfer(addr1.address, 2.5)).to.be.reverted;
  });
});