/* eslint-disable react-native/no-inline-styles */
/* eslint-disable react/no-unstable-nested-components */
import React, {
  createContext,
  useContext,
  useRef,
  useCallback,
  useState,
} from 'react';
import {
  BottomSheetModal,
  BottomSheetView,
  BottomSheetBackdrop,
} from '@gorhom/bottom-sheet';

type BottomSheetContextType = {
  openSheet: (id: string) => void;
  closeSheet: () => void;
  setContent: (id: string, component: React.ReactNode) => void;
  activeId: string | null;
  isOpen: boolean;
};

const BottomSheetContext = createContext<BottomSheetContextType | null>(null);

export const BottomSheetProvider = ({ children }: any) => {
  const bottomSheetRef = useRef<BottomSheetModal>(null);
  const [contentMap, setContentMap] = useState<Record<string, React.ReactNode>>(
    {}
  );
  const [activeId, setActiveId] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  const openSheet = useCallback((id: string) => {
    setActiveId(id);
    bottomSheetRef.current?.present();
    setIsOpen(true);
  }, []);

  const closeSheet = useCallback(() => {
    bottomSheetRef.current?.dismiss();
    setActiveId(null);
    setIsOpen(false);
  }, []);

  const setContent = useCallback((id: string, component: React.ReactNode) => {
    setContentMap(prev => ({ ...prev, [id]: component }));
  }, []);

  return (
    <BottomSheetContext.Provider
      value={{ openSheet, closeSheet, setContent, activeId, isOpen }}
    >
      {children}

      <BottomSheetModal
        ref={bottomSheetRef}
        snapPoints={['80%']}
        backdropComponent={props => (
          <BottomSheetBackdrop
            {...props}
            disappearsOnIndex={-1}
            appearsOnIndex={0}
            pressBehavior="close"
          />
        )}
        onDismiss={() => {
          setActiveId(null);
          setIsOpen(false);
        }}
      >
        <BottomSheetView style={{ flex: 1, padding: 16, paddingBottom: 256 }}>
          {activeId ? contentMap[activeId] : null}
        </BottomSheetView>
      </BottomSheetModal>
    </BottomSheetContext.Provider>
  );
};

export const useBottomSheet = () => {
  const context = useContext(BottomSheetContext);
  if (!context) {
    throw new Error(
      'useBottomSheet debe usarse dentro de un BottomSheetProvider',
    );
  }
  return context;
};
