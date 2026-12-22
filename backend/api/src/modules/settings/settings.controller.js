import { logAction } from '../audit/audit.service.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import * as service from './settings.service.js';
import { successResponse } from '../../utils/responseHandler.js';

export const updateSetting = asyncHandler(async (req, res) => {
  const data = await service.updateSetting(
    req.body.key,
    req.body.value,
    { preserveBrands: req.body.preserveBrands }
  );

  if (req.body.key === 'homepageMerchandising') {
    await logAction({ userId: req.user.id, action: 'HOMEPAGE_MERCHANDISING_UPDATED', entity: 'Settings',
      entityId: data._id, details: 'Updated homepage merchandising' }).catch(() => {});
  }
  successResponse(res, data, 'Setting updated');
});

export const getSetting = asyncHandler(async (req, res) => {
  const data = await service.fetchSetting(req.params.key);

  successResponse(res, data);
});

export const getAllSettings = asyncHandler(async (req, res) => {
  const data = await service.getAllSettings();

  successResponse(res, data);
});

export const getPublicConfig = asyncHandler(async (req, res) => {
  const data = await service.getPublicConfig();
  successResponse(res, data);
});
