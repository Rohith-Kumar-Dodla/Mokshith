import Settings from './settings.model.js';

export const upsertSetting = (key, value) =>
  Settings.findOneAndUpdate(
    { key },
    { value },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

export const getSetting = (key) =>
  Settings.findOne({ key });

export const getAllSettings = () =>
  Settings.find({});

export const replaceSetting = (snapshot, value) =>
  Settings.findOneAndUpdate({ _id: snapshot._id, value: { $eq: snapshot.value } }, { $set: { value } }, { returnDocument: 'after' });

export const insertSetting = (key, value) => Settings.create({ key, value });
