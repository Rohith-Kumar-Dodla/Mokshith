import mongoose from 'mongoose';

const evidenceSchema = new mongoose.Schema({
  supplierRequestId: { type: mongoose.Schema.Types.ObjectId, ref: 'SupplierOrder', required: true, index: true },
  name: { type: String, required: true },
  contentType: { type: String, required: true },
  data: { type: Buffer, required: true, select: false },
});

export default mongoose.model('SupplierReceiptEvidence', evidenceSchema);
