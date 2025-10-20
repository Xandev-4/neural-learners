'use client';

import { usePerformance } from '@/lib/performance-context';
import { motion as framerMotion } from 'framer-motion';

// List of all Framer Motion props to filter out
const motionProps = [
  'initial',
  'animate',
  'exit',
  'variants',
  'transition',
  'whileHover',
  'whileTap',
  'whileFocus',
  'whileDrag',
  'whileInView',
  'viewport',
  'drag',
  'dragConstraints',
  'dragElastic',
  'dragMomentum',
  'onDragStart',
  'onDragEnd',
  'onDrag',
  'layout',
  'layoutId',
  'style',
  'onAnimationStart',
  'onAnimationComplete',
];

// Filter out motion-specific props
const filterMotionProps = (props) => {
  const filtered = { ...props };
  motionProps.forEach(prop => {
    delete filtered[prop];
  });
  return filtered;
};

// Static component that strips out motion props
const createStaticComponent = (Component) => {
  return ({ children, className, ...props }) => {
    const filteredProps = filterMotionProps(props);
    return (
      <Component className={className} {...filteredProps}>
        {children}
      </Component>
    );
  };
};

// Create static versions of all elements
const staticElements = {
  div: createStaticComponent('div'),
  section: createStaticComponent('section'),
  nav: createStaticComponent('nav'),
  aside: createStaticComponent('aside'),
  header: createStaticComponent('header'),
  footer: createStaticComponent('footer'),
  main: createStaticComponent('main'),
  article: createStaticComponent('article'),
  span: createStaticComponent('span'),
  button: createStaticComponent('button'),
  a: createStaticComponent('a'),
  h1: createStaticComponent('h1'),
  h2: createStaticComponent('h2'),
  h3: createStaticComponent('h3'),
  h4: createStaticComponent('h4'),
  p: createStaticComponent('p'),
  ul: createStaticComponent('ul'),
  li: createStaticComponent('li'),
};

export function useMotion() {
  const { performanceMode } = usePerformance();
  
  // Return static elements in performance mode, framer-motion otherwise
  return performanceMode ? staticElements : framerMotion;
}
