import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { network } from "hardhat";

const connection = await network.create("0g-testnet");
const { ethers } = connection;

try {
  const signers = await ethers.getSigners();

  if (signers.length === 0) {
    throw new Error("PRIVATE_KEY is required to deploy AuditRegistry to 0G testnet.");
  }

  const registry = await ethers.deployContract("AuditRegistry");
  await registry.waitForDeployment();

  const contractAddress = await registry.getAddress();
  const networkInfo = await ethers.provider.getNetwork();
  const deployment = {
    network: "0g-testnet",
    chainId: Number(networkInfo.chainId),
    contractAddress,
    deployedAt: new Date().toISOString()
  };
  const outputPath = resolve("web/reports/registry.json");

  await mkdir(dirname(outputPath), { recursive: true });
  await writeFile(outputPath, `${JSON.stringify(deployment, null, 2)}\n`, "utf8");

  console.log(JSON.stringify(deployment, null, 2));
} finally {
  await connection.close();
}
