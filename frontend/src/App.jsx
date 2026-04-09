import { useState, useEffect } from 'react';
import { getContract } from './utils/contract';
import { uploadToIPFS } from './utils/ipfs';
import { 
  Building2, 
  Stethoscope, 
  ShieldCheck, 
  UserCircle 
} from 'lucide-react';

export default function App() {
  const [account, setAccount] = useState('');
  const [contract, setContract] = useState(null);
  const [role, setRole] = useState('HOSPITAL_ROLE'); // Default selected role tab
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState(null);
  const [patientAddr, setPatientAddr] = useState('');
  const [ipfsHashToVerify, setIpfsHashToVerify] = useState('');
  const [recordsList, setRecordsList] = useState([]);

  useEffect(() => {
    // Basic setup if already connected
    if (window.ethereum) {
      window.ethereum.on('accountsChanged', (accounts) => {
        if (accounts.length > 0) setAccount(accounts[0]);
      });
    }
  }, []);

  const connectWallet = async () => {
    try {
      const { contract, signer } = await getContract();
      const addr = await signer.getAddress();
      setAccount(addr);
      setContract(contract);
    } catch (err) {
      console.error(err);
      alert("Error connecting wallet.");
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file || !patientAddr) return alert("Missing file or patient address");
    
    setLoading(true);
    try {
      // 1. Upload to IPFS
      const hash = await uploadToIPFS(file);
      
      // 2. Transact to blockchain
      const tx = await contract.uploadRecord(patientAddr, hash);
      await tx.wait();
      
      alert(`Successfully uploaded and minted. Hash: ${hash}`);
      setFile(null);
      setPatientAddr('');
    } catch (err) {
      console.error(err);
      alert("Error uploading record: " + err.message);
    }
    setLoading(false);
  };

  const handleSign = async (e) => {
    e.preventDefault();
    if (!ipfsHashToVerify) return alert("Missing Hash");

    setLoading(true);
    try {
      const tx = await contract.signRecord(ipfsHashToVerify);
      await tx.wait();
      alert("Record signed successfully!");
      setIpfsHashToVerify('');
    } catch (err) {
      console.error(err);
      alert("Error signing: " + err.message);
    }
    setLoading(false);
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    if (!ipfsHashToVerify) return alert("Missing Hash");

    setLoading(true);
    try {
      const record = await contract.getRecord(ipfsHashToVerify);
      console.log(record);
      if (!record.isSigned) {
         alert("Record is NOT signed by a doctor yet.");
      } else {
         const tx = await contract.verifyRecord(ipfsHashToVerify);
         await tx.wait();
         alert("Record is verified and claim processed!");
      }
      setIpfsHashToVerify('');
    } catch (err) {
      console.error(err);
      alert("Error verifying: " + err.message);
    }
    setLoading(false);
  };

  return (
    <div className="app-container">
      <header>
        <div className="logo-section">
          <h1>MediChain</h1>
        </div>
        <div>
          {account ? (
            <div className="wallet-btn" style={{cursor: 'default'}}>
              Connected: {account.slice(0, 6)}...{account.slice(-4)}
            </div>
          ) : (
            <button className="wallet-btn" onClick={connectWallet}>
              Connect Wallet
            </button>
          )}
        </div>
      </header>

      {!account ? (
        <div style={{textAlign: 'center', marginTop: '10vh'}}>
          <h2>Please connect your Web3 Wallet to continue</h2>
          <p style={{color: 'var(--text-muted)', marginTop: '1rem'}}>
            Ensure MetaMask is installed and you are on the local Hardhat test network.
          </p>
        </div>
      ) : (
        <div className="dashboard">
          <div className="sidebar">
            <div 
              className={`role-card ${role === 'PATIENT_ROLE' ? 'active' : ''}`}
              onClick={() => setRole('PATIENT_ROLE')}
            >
              <UserCircle size={32} style={{marginBottom: 10, color: 'var(--primary)'}} />
              <h3>Patient</h3>
              <p>View My Records</p>
            </div>
            
            <div 
              className={`role-card ${role === 'HOSPITAL_ROLE' ? 'active' : ''}`}
              onClick={() => setRole('HOSPITAL_ROLE')}
            >
              <Building2 size={32} style={{marginBottom: 10, color: '#f59e0b'}} />
              <h3>Hospital</h3>
              <p>Upload new records</p>
            </div>

            <div 
              className={`role-card ${role === 'DOCTOR_ROLE' ? 'active' : ''}`}
              onClick={() => setRole('DOCTOR_ROLE')}
            >
              <Stethoscope size={32} style={{marginBottom: 10, color: '#ec4899'}} />
              <h3>Doctor</h3>
              <p>Sign & Authenicate</p>
            </div>

            <div 
              className={`role-card ${role === 'INSURANCE_ROLE' ? 'active' : ''}`}
              onClick={() => setRole('INSURANCE_ROLE')}
            >
              <ShieldCheck size={32} style={{marginBottom: 10, color: '#10b981'}} />
              <h3>Insurance</h3>
              <p>Verify records for Claims</p>
            </div>
          </div>

          <div className="main-content">
            {role === 'HOSPITAL_ROLE' && (
              <div>
                <h2 className="section-title"><Building2 /> Hospital / Clinic Form</h2>
                <form onSubmit={handleUpload}>
                  <div className="form-group">
                    <label>Patient Wallet Address</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      value={patientAddr}
                      onChange={e => setPatientAddr(e.target.value)}
                      placeholder="0x..."
                    />
                  </div>
                  <div className="form-group">
                    <label>Medical Record File (PDF/Image)</label>
                    <input 
                      type="file" 
                      className="form-control" 
                      onChange={e => setFile(e.target.files[0])}
                    />
                  </div>
                  <button className="btn" type="submit" disabled={loading}>
                    {loading ? <div className="loader"></div> : "Upload & Mint Record"}
                  </button>
                </form>
              </div>
            )}

            {role === 'DOCTOR_ROLE' && (
              <div>
                <h2 className="section-title"><Stethoscope /> Doctor Signature Panel</h2>
                <form onSubmit={handleSign}>
                  <div className="form-group">
                    <label>Record IPFS Hash</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      value={ipfsHashToVerify}
                      onChange={e => setIpfsHashToVerify(e.target.value)}
                      placeholder="Qm..."
                    />
                  </div>
                  <button className="btn" type="submit" disabled={loading}>
                    {loading ? <div className="loader"></div> : "Sign Record"}
                  </button>
                </form>
              </div>
            )}

            {role === 'INSURANCE_ROLE' && (
              <div>
                <h2 className="section-title"><ShieldCheck /> Insurance Verification</h2>
                <form onSubmit={handleVerify}>
                  <div className="form-group">
                    <label>Record IPFS Hash to Verify</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      value={ipfsHashToVerify}
                      onChange={e => setIpfsHashToVerify(e.target.value)}
                      placeholder="Qm..."
                    />
                  </div>
                  <button className="btn" type="submit" disabled={loading}>
                    {loading ? <div className="loader"></div> : "Verify and Process Claim"}
                  </button>
                </form>
              </div>
            )}

            {role === 'PATIENT_ROLE' && (
              <div>
                <h2 className="section-title"><UserCircle /> My Dashboard</h2>
                <p style={{color: 'var(--text-muted)'}}>
                  Welcome back. Your medical records are secure on the MediChain.
                </p>
                <div style={{marginTop: '2rem'}}>
                  {/* Demo records loop */}
                  <div className="record-card">
                    <div>
                      <h4>Blood Test Results</h4>
                      <p style={{fontSize: '0.85rem', color: 'var(--text-muted)'}}>IPFS Hash: QmDemo123...</p>
                    </div>
                    <div>
                      <span className="status-badge status-verified">Verified</span>
                    </div>
                  </div>
                  
                  <div className="record-card">
                    <div>
                      <h4>MRI Scan</h4>
                      <p style={{fontSize: '0.85rem', color: 'var(--text-muted)'}}>IPFS Hash: QmTest456...</p>
                    </div>
                    <div>
                      <span className="status-badge status-pending">Pending Sign</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
