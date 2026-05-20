import React, { useState, useEffect } from 'react';
import { fetchAPI } from '@/lib/fetchAPI';
import { X } from 'lucide-react';

const PopupModal = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [popupData, setPopupData] = useState(null);

  const fetchPopupBanner = async () => {
    try {
      const response = await fetchAPI('/banner');
      
      // Find the active popup banner from the array
      const popupBanner = response?.find(
        banner => banner.bannerType === 'popup' && banner.isActive === true
      );
      
      if (popupBanner && popupBanner.isActive) {
        setPopupData(popupBanner);
        const hasSeenPopup = sessionStorage.getItem(`popup_${popupBanner._id}`);
        if (!hasSeenPopup) {
          // Small delay to ensure page loads smoothly
          setTimeout(() => {
            setIsOpen(true);
          }, 1000);
          sessionStorage.setItem(`popup_${popupBanner._id}`, 'true');
        }
      }
    } catch (error) {
      console.error('Error fetching popup:', error);
    }
  };

  useEffect(() => {
    fetchPopupBanner();
  }, []);

  const handleClose = () => setIsOpen(false);
  
  const handleRedirect = () => {
    if (popupData?.redirectUrl) {
      // Handle redirect URL - if it starts with http or https, open as external link
      // Otherwise treat as internal route
      if (popupData.redirectUrl.startsWith('http')) {
        window.location.href = popupData.redirectUrl;
      } else {
        // For internal routes like 'eidsales' -> '/eidsales'
        window.location.href = `/${popupData.redirectUrl}`;
      }
    }
    setIsOpen(false);
  };

  if (!isOpen || !popupData) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="relative max-w-2xl w-full">
        <button
          onClick={handleClose}
          className="absolute -top-10 right-0 text-white hover:text-gray-300 transition-colors"
          aria-label="Close popup"
        >
          <X size={24} />
        </button>
        <img
          src={popupData.thumbnail}
          alt={popupData.name || "Promotion"}
          className="w-full h-auto rounded-lg cursor-pointer shadow-2xl hover:opacity-95 transition-opacity"
          onClick={handleRedirect}
          loading="lazy"
        />
      </div>
    </div>
  );
};

export default PopupModal;