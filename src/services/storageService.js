// Storage service disabled - just store filenames
export const uploadReceipt = async (userId, expenseId, file) => {
  try {
    // Just return the filename instead of uploading
    return { success: true, url: file.name };
  } catch (error) {
    console.error('Upload receipt error:', error);
    return { success: false, error: error.message };
  }
};

export const deleteReceipt = async (receiptPath) => {
  try {
    return { success: true };
  } catch (error) {
    console.error('Delete receipt error:', error);
    return { success: false, error: error.message };
  }
};