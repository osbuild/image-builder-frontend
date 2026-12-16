import { useEffect, useState } from 'react';

import cockpit from 'cockpit';

import { useAppSelector } from '@/store/hooks';
import { selectIsOnPremise } from '@/store/slices/env';

export const useCockpitFilesAvailable = (): boolean => {
  const isOnPremise = useAppSelector(selectIsOnPremise);
  const [isAvailable, setIsAvailable] = useState(false);

  useEffect(() => {
    if (!isOnPremise) {
      return;
    }

    const checkFilesAvailable = async () => {
      try {
        const manifestPath = '/usr/share/cockpit/files/manifest.json';
        const file = cockpit.file(manifestPath);
        const content = await file.read();
        setIsAvailable(!!content);
      } catch {
        setIsAvailable(false);
      }
    };

    checkFilesAvailable();
  }, [isOnPremise]);

  return isAvailable;
};
