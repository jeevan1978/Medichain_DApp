import hre from "hardhat";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function main() {
    const [deployer] = await hre.ethers.getSigners();
    console.log("Deploying contract with account:", deployer.address);

    const PatientRecord = await hre.ethers.getContractFactory("PatientRecord");
    const patientRecord = await PatientRecord.deploy();
    
    // Wait for the deployment transaction to be mined
    await patientRecord.waitForDeployment();
    const contractAddress = await patientRecord.getAddress();

    console.log("PatientRecord deployed to:", contractAddress);

    // GRANT ROLES TO DEPLOYER FOR EASY TESTING
    console.log("Granting testing roles to deployer...");
    const tx1 = await patientRecord.addHospital(deployer.address);
    await tx1.wait();
    const tx2 = await patientRecord.addDoctor(deployer.address);
    await tx2.wait();
    const tx3 = await patientRecord.addInsurance(deployer.address);
    await tx3.wait();
    console.log("Testing roles granted perfectly!");

    // Save the contract address and ABI to the frontend so it can be used easily
    const frontendDir = path.join(__dirname, "..", "..", "frontend", "src", "contracts");
    if (!fs.existsSync(frontendDir)) {
        fs.mkdirSync(frontendDir, { recursive: true });
    }

    // Save Address
    fs.writeFileSync(
        path.join(frontendDir, "contract-address.json"),
        JSON.stringify({ PatientRecord: contractAddress }, undefined, 2)
    );

    // Save ABI
    const PatientRecordArtifact = hre.artifacts.readArtifactSync("PatientRecord");
    fs.writeFileSync(
        path.join(frontendDir, "PatientRecord.json"),
        JSON.stringify(PatientRecordArtifact, null, 2)
    );
    console.log("Saved artifacts to frontend directory!");
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
