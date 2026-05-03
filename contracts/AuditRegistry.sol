// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract AuditRegistry {
    struct Audit {
        uint256 auditId;
        string subject;
        string storageRoot;
        string reportHash;
        uint256 score;
        string verdict;
        uint256 recordedAt;
        address recorder;
    }

    uint256 public nextAuditId = 1;
    mapping(uint256 => Audit) private audits;

    event AuditRecorded(
        uint256 indexed auditId,
        string subject,
        string storageRoot,
        string reportHash,
        uint256 score,
        string verdict,
        address indexed recorder
    );

    function recordAudit(
        string calldata subject,
        string calldata storageRoot,
        string calldata reportHash,
        uint256 score,
        string calldata verdict
    ) external returns (uint256 auditId) {
        require(bytes(subject).length > 0, "subject required");
        require(bytes(storageRoot).length > 0, "storageRoot required");
        require(bytes(reportHash).length > 0, "reportHash required");
        require(bytes(verdict).length > 0, "verdict required");

        auditId = nextAuditId++;
        audits[auditId] = Audit({
            auditId: auditId,
            subject: subject,
            storageRoot: storageRoot,
            reportHash: reportHash,
            score: score,
            verdict: verdict,
            recordedAt: block.timestamp,
            recorder: msg.sender
        });

        emit AuditRecorded(auditId, subject, storageRoot, reportHash, score, verdict, msg.sender);
    }

    function getAudit(uint256 auditId) external view returns (Audit memory) {
        return audits[auditId];
    }
}
