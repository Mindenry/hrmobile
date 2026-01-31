import { I18n } from 'i18n-js';
import * as Localization from 'expo-localization';
import en from './translations/en';
import th from './translations/th';
import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Initialize i18n
const i18n = new I18n({
    en,
    th,
});

// Set fallback
i18n.enableFallback = true;
i18n.defaultLocale = 'en';

const LANGUAGE_KEY = 'user-language';

export const useLanguage = () => {
    const [locale, setLocale] = useState(i18n.locale);
    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {
        loadLanguage();
    }, []);

    const loadLanguage = async () => {
        try {
            const savedLanguage = await AsyncStorage.getItem(LANGUAGE_KEY);
            if (savedLanguage) {
                i18n.locale = savedLanguage;
                setLocale(savedLanguage);
            } else {
                // Use device locale or default to 'en'
                const deviceLocale = Localization.getLocales()[0]?.languageCode || 'en';
                const supportedLocale = ['en', 'th'].includes(deviceLocale) ? deviceLocale : 'en';
                i18n.locale = supportedLocale;
                setLocale(supportedLocale);
            }
        } catch (error) {
            console.error('Failed to load language', error);
            i18n.locale = 'en';
            setLocale('en');
        } finally {
            setIsLoaded(true);
        }
    };

    const changeLanguage = async (lang: string) => {
        try {
            i18n.locale = lang;
            setLocale(lang);
            await AsyncStorage.setItem(LANGUAGE_KEY, lang);
        } catch (error) {
            console.error('Failed to save language', error);
        }
    };

    return {
        locale,
        changeLanguage,
        t: (scope: string, options?: any) => i18n.t(scope, options),
        isLoaded
    };
};

export default i18n;
