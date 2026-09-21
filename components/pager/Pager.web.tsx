import React, { forwardRef, useImperativeHandle, useState } from 'react';
import { StyleProp, View, ViewStyle } from 'react-native';

export interface PagerHandle {
  setPage: (page: number) => void;
}

interface PagerProps {
  children: React.ReactNode;
  initialPage?: number;
  onPageScroll?: (event: { nativeEvent: { position: number; offset: number } }) => void;
  onPageSelected?: (event: { nativeEvent: { position: number } }) => void;
  style?: StyleProp<ViewStyle>;
}

const WebPager = forwardRef<PagerHandle, PagerProps>(function WebPager(
  { children, initialPage = 0, onPageScroll, onPageSelected, style },
  ref,
) {
  const pages = React.Children.toArray(children);
  const [page, setPage] = useState(initialPage);

  useImperativeHandle(ref, () => ({
    setPage(nextPage) {
      const boundedPage = Math.max(0, Math.min(nextPage, pages.length - 1));
      setPage(boundedPage);
      onPageScroll?.({ nativeEvent: { position: boundedPage, offset: 0 } });
      onPageSelected?.({ nativeEvent: { position: boundedPage } });
    },
  }), [onPageScroll, onPageSelected, pages.length]);

  return <View style={style}>{pages[page]}</View>;
});

export default WebPager;
