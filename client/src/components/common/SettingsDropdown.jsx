import React, { useState, useRef, useEffect } from 'react';
import { useSettings } from '../../context/SettingsContext';

const SettingsDropdown = () => {
    const {
        language,
        theme,
        deliveryLocation,
        changeLanguage,
        toggleTheme,
        updateDeliveryLocation,
        t,
        availableLanguages,
        indianCities
    } = useSettings();
    
    const [isOpen, setIsOpen] = useState(false);
    const [showLocationDropdown, setShowLocationDropdown] = useState(false);
    const dropdownRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
                setShowLocationDropdown(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleLocationSelect = (city) => {
        updateDeliveryLocation(city);
        setShowLocationDropdown(false);
    };

    return (
        <div className="relative" ref={dropdownRef}>
            {/* Settings Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                aria-label="Settings"
            >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
            </button>

            {/* Dropdown Menu */}
            {isOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 z-50">
                    <div className="p-4">
                        <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-4">Settings</h3>
                        
                        {/* Theme Toggle */}
                        <div className="mb-4 pb-4 border-b border-gray-200 dark:border-gray-700">
                            <label className="flex items-center justify-between cursor-pointer">
                                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                    {theme === 'dark' ? t('darkMode') : t('lightMode')}
                                </span>
                                <button
                                    onClick={toggleTheme}
                                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                                        theme === 'dark' ? 'bg-purple-600' : 'bg-gray-300'
                                    }`}
                                >
                                    <span
                                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                            theme === 'dark' ? 'translate-x-6' : 'translate-x-1'
                                        }`}
                                    >
                                        {theme === 'dark' ? '🌙' : '☀️'}
                                    </span>
                                </button>
                            </label>
                        </div>

                        {/* Language Selector */}
                        <div className="mb-4 pb-4 border-b border-gray-200 dark:border-gray-700">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                {t('language')}
                            </label>
                            <div className="grid grid-cols-2 gap-2 max-h-60 overflow-y-auto">
                                {availableLanguages.map((lang) => (
                                    <button
                                        key={lang.code}
                                        onClick={() => changeLanguage(lang.code)}
                                        className={`flex items-center justify-start gap-2 p-2 rounded-lg border-2 transition-all ${
                                            language === lang.code
                                                ? 'border-purple-600 bg-purple-50 dark:bg-purple-900/20'
                                                : 'border-gray-200 dark:border-gray-700 hover:border-purple-300'
                                        }`}
                                    >
                                        <span className="text-xl">{lang.flag}</span>
                                        <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
                                            {lang.name}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Delivery Location */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                {t('deliveryLocation')}
                            </label>
                            <div className="relative">
                                <button
                                    onClick={() => setShowLocationDropdown(!showLocationDropdown)}
                                    className="w-full flex items-center justify-between px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                                >
                                    <span className="flex items-center gap-2">
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                        </svg>
                                        {deliveryLocation || t('selectLocation')}
                                    </span>
                                    <svg className={`w-4 h-4 transition-transform ${showLocationDropdown ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                    </svg>
                                </button>

                                {showLocationDropdown && (
                                    <div className="absolute top-full left-0 right-0 mt-1 max-h-60 overflow-y-auto bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg shadow-lg z-10">
                                        {indianCities.map((city) => (
                                            <button
                                                key={city}
                                                onClick={() => handleLocationSelect(city)}
                                                className={`w-full px-4 py-2 text-left text-sm hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-colors ${
                                                    deliveryLocation === city
                                                        ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 font-medium'
                                                        : 'text-gray-700 dark:text-gray-300'
                                                }`}
                                            >
                                                {city}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SettingsDropdown;
