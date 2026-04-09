import axios from "axios";

// This will use Pinata to upload files
// The user should place these in .env
const pinataApiKey = import.meta.env.VITE_PINATA_API_KEY;
const pinataSecretApiKey = import.meta.env.VITE_PINATA_SECRET_API_KEY;

export const uploadToIPFS = async (file) => {
    if (!pinataApiKey || !pinataSecretApiKey) {
        throw new Error("Pinata API keys are missing in the .env file.");
    }

    const url = `https://api.pinata.cloud/pinning/pinFileToIPFS`;

    // We gather a local file
    let data = new FormData();
    data.append("file", file);

    const metadata = JSON.stringify({
        name: file.name,
        keyvalues: {
            "type": "medical_record"
        }
    });
    data.append("pinataMetadata", metadata);

    const pinataOptions = JSON.stringify({
        cidVersion: 0,
    });
    data.append("pinataOptions", pinataOptions);

    try {
        const res = await axios.post(url, data, {
            maxBodyLength: "Infinity",
            headers: {
                "Content-Type": `multipart/form-data; boundary=${data._boundary}`,
                "pinata_api_key": pinataApiKey,
                "pinata_secret_api_key": pinataSecretApiKey
            }
        });
        
        console.log("File uploaded to IPFS via Pinata: ", res.data.IpfsHash);
        return res.data.IpfsHash;
    } catch (error) {
        console.error("Error uploading file to IPFS:", error);
        throw error;
    }
};
