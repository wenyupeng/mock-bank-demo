export const logInfo = (...args: any[]) => {
  console.log('[INFO]', new Date().toISOString(), ...args);
};

export const logError = (...args: any[]) => {
  console.error('[ERROR]', new Date().toISOString(), ...args);
};