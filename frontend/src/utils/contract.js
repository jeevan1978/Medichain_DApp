import { ethers } from "ethers";
import contractAddressPath from "../contracts/contract-address.json";
import PatientRecordArtifact from "../contracts/PatientRecord.json";

export const getContract = async () => {
    if (!window.ethereum) {
        throw new Error("MetaMask is not installed!");
    }
    await window.ethereum.request({ method: "eth_requestAccounts" });
    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();
    
    const contract = new ethers.Contract(
        contractAddressPath.PatientRecord,
        PatientRecordArtifact.abi,
        signer
    );
    return { contract, signer };
};
