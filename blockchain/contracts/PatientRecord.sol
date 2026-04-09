// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/AccessControl.sol";

contract PatientRecord is AccessControl {
    bytes32 public constant DOCTOR_ROLE = keccak256("DOCTOR_ROLE");
    bytes32 public constant HOSPITAL_ROLE = keccak256("HOSPITAL_ROLE");
    bytes32 public constant INSURANCE_ROLE = keccak256("INSURANCE_ROLE");

    struct Record {
        string ipfsHash;
        address addedBy;
        address patient;
        bool isVerified; // by insurance
        bool isSigned;   // by doctor
        address doctor;  // doctor who signed
        uint256 timestamp;
    }

    // Mapping from ipfsHash to Record
    mapping(string => Record) public records;
    // Map patient address to their records' hashes
    mapping(address => string[]) public patientRecords;

    event RecordUploaded(string indexed ipfsHash, address indexed patient, address indexed hospital);
    event RecordSigned(string indexed ipfsHash, address indexed doctor);
    event RecordVerified(string indexed ipfsHash, address indexed insuranceCorp);

    constructor() {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
    }

    // Role management wrappers
    function addDoctor(address account) public onlyRole(DEFAULT_ADMIN_ROLE) {
        grantRole(DOCTOR_ROLE, account);
    }

    function addHospital(address account) public onlyRole(DEFAULT_ADMIN_ROLE) {
        grantRole(HOSPITAL_ROLE, account);
    }

    function addInsurance(address account) public onlyRole(DEFAULT_ADMIN_ROLE) {
        grantRole(INSURANCE_ROLE, account);
    }

    // Hospital uploads a record
    function uploadRecord(address patient, string memory ipfsHash) public onlyRole(HOSPITAL_ROLE) {
        require(records[ipfsHash].timestamp == 0, "Record already exists");

        records[ipfsHash] = Record({
            ipfsHash: ipfsHash,
            addedBy: msg.sender,
            patient: patient,
            isVerified: false,
            isSigned: false,
            doctor: address(0),
            timestamp: block.timestamp
        });

        patientRecords[patient].push(ipfsHash);

        emit RecordUploaded(ipfsHash, patient, msg.sender);
    }

    // Doctor signs the record indicating authenticity
    function signRecord(string memory ipfsHash) public onlyRole(DOCTOR_ROLE) {
        require(records[ipfsHash].timestamp != 0, "Record does not exist");
        require(!records[ipfsHash].isSigned, "Record already signed");

        records[ipfsHash].isSigned = true;
        records[ipfsHash].doctor = msg.sender;

        emit RecordSigned(ipfsHash, msg.sender);
    }

    // Insurance company verifies the record before processing
    function verifyRecord(string memory ipfsHash) public onlyRole(INSURANCE_ROLE) {
        require(records[ipfsHash].timestamp != 0, "Record does not exist");
        require(records[ipfsHash].isSigned, "Record must be signed by a doctor first");
        require(!records[ipfsHash].isVerified, "Record already verified");

        records[ipfsHash].isVerified = true;

        emit RecordVerified(ipfsHash, msg.sender);
    }

    // Fetch all records for a patient
    function getPatientRecords(address patient) public view returns (string[] memory) {
        // Can add access control here if needed, currently let's make it fetchable for simplicity,
        // or check if msg.sender is patient, doctor, hospital, or insurance.
        return patientRecords[patient];
    }
    
    // Fetch details of a single record
    function getRecord(string memory ipfsHash) public view returns (Record memory) {
        return records[ipfsHash];
    }
}
