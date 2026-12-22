export function vendorApplicationDetails(user) {
  return {
    reference: 'DD-V' + BigInt('0x' + String(user._id)).toString(36).toUpperCase(),
    businessName: user.businessName || user.companyName,
    submittedAt: user.createdAt,
    status: user.status,
    ...(user.status === 'REJECTED' && user.vendorRejectionReason && { reason: user.vendorRejectionReason }),
  };
}
