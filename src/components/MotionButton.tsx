import React from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';

export const TACTILE_SPRING = {
  type: 'spring' as const,
  stiffness: 460,
  damping: 26,
  mass: 0.8,
};

export const TACTILE_BUTTON_MOTION = {
  whileHover: { scale: 1.02 },
  whileTap: { scale: 0.965 },
  transition: TACTILE_SPRING,
};

type MotionButtonProps = HTMLMotionProps<'button'>;

export const MotionButton: React.FC<MotionButtonProps> = ({
  disabled,
  whileHover,
  whileTap,
  transition,
  children,
  ...rest
}) => {
  return (
    <motion.button
      disabled={disabled}
      whileHover={disabled ? undefined : (whileHover ?? TACTILE_BUTTON_MOTION.whileHover)}
      whileTap={disabled ? undefined : (whileTap ?? TACTILE_BUTTON_MOTION.whileTap)}
      transition={transition ?? TACTILE_SPRING}
      {...rest}
    >
      {children}
    </motion.button>
  );
};
