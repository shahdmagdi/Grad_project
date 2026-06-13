import API from './api';

const segmentationService = {

  getSegmentation: async (scanId) => {
    try {
      const res = await API.post(`/segmentation/${scanId}`, null, {
        timeout: 300000,  // ← only change: 5 min timeout for HF Space
      });
      return res.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to run segmentation.');
    }
  },

  deleteSegmentation: async (scanId) => {
    try {
      const res = await API.delete(`/segmentation/${scanId}`);
      return res.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to delete segmentation.');
    }
  },

};

export default segmentationService;