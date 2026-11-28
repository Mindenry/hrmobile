import React, { useEffect, useRef } from 'react';
import { Animated, ViewStyle } from 'react-native';
import { motion, useReducedMotion } from '../../utils/motion';

interface Props {
  children: React.ReactNode;
  delay?: number;
  style?: ViewStyle;
}

export const FadeIn = ({ children, delay = 0, style }: Props) => {
  const reduced = useReducedMotion();
  const opacity = useRef(new Animated.Value(reduced ? 1 : 0)).current;
  const translateY = useRef(new Animated.Value(reduced ? 0 : 8)).current;

  useEffect(() => {
    if (reduced) {
      opacity.setValue(1);
      translateY.setValue(0);
      return;
    }

    const animation = Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: motion.page,
        delay,
        easing: motion.easeOut,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: motion.page,
        delay,
        easing: motion.easeOut,
        useNativeDriver: true,
      }),
    ]);

    animation.start();
    return () => animation.stop();
  }, [delay, reduced, opacity, translateY]);

  return (
    <Animated.View style={[style, { opacity, transform: [{ translateY }] }]}>
      {children}
    </Animated.View>
  );
};
