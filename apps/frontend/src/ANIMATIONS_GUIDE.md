# Premium Animations System Guide

This guide explains how to use the new premium animations system in the NDLS application.

## Overview

The animations system includes:
- **Performance-aware animations** that adapt to device capabilities
- **Framer Motion components** for advanced animations
- **Premium CSS animations** for smooth transitions
- **Responsive design** that works on low-end and high-end devices

## Performance Detection

The system automatically detects device performance and adapts:

```typescript
import { 
  detectDevicePerformance, 
  shouldAnimateHeavy, 
  shouldAnimateLight,
  getAnimationDuration 
} from './utils/performance';

const perf = detectDevicePerformance();
console.log(perf.isLowEnd); // true for low-end devices
console.log(perf.isHighEnd); // true for high-end devices
console.log(perf.cores); // number of CPU cores
console.log(perf.memory); // device memory in GB
```

## Animated Components

### 1. AnimatedPage
Wraps entire pages with fade-in animations.

```tsx
import { AnimatedPage } from './components/AnimatedPage';

export function MyPage() {
  return (
    <AnimatedPage className="my-page">
      <h1>Page Content</h1>
    </AnimatedPage>
  );
}
```

### 2. AnimatedCard
Individual cards with hover effects and smooth transitions.

```tsx
import { AnimatedCard } from './components/AnimatedCard';

export function MyCard() {
  return (
    <AnimatedCard className="my-card" onClick={() => console.log('clicked')}>
      <h3>Card Title</h3>
      <p>Card content</p>
    </AnimatedCard>
  );
}
```

### 3. AnimatedButton
Buttons with premium click and hover animations.

```tsx
import { AnimatedButton } from './components/AnimatedButton';

export function MyButton() {
  return (
    <AnimatedButton 
      className="btn-primary"
      onClick={() => console.log('clicked')}
    >
      Click Me
    </AnimatedButton>
  );
}
```

### 4. AnimatedContainer
Container with staggered children animations.

```tsx
import { AnimatedContainer } from './components/AnimatedContainer';

export function MyList() {
  return (
    <AnimatedContainer className="my-grid">
      <div>Item 1</div>
      <div>Item 2</div>
      <div>Item 3</div>
    </AnimatedContainer>
  );
}
```

### 5. AnimatedList
List with staggered item animations.

```tsx
import { AnimatedList } from './components/AnimatedList';

const items = [
  { id: 1, content: <div>Item 1</div> },
  { id: 2, content: <div>Item 2</div> },
];

export function MyAnimatedList() {
  return (
    <AnimatedList 
      items={items}
      className="my-list"
      itemClassName="list-item"
    />
  );
}
```

### 6. AnimatedModal
Modal dialogs with smooth scale and fade animations.

```tsx
import { AnimatedModal } from './components/AnimatedModal';

export function MyModal() {
  const [open, setOpen] = useState(false);
  
  return (
    <>
      <button onClick={() => setOpen(true)}>Open Modal</button>
      <AnimatedModal 
        isOpen={open}
        onClose={() => setOpen(false)}
        title="Modal Title"
      >
        <p>Modal content goes here</p>
      </AnimatedModal>
    </>
  );
}
```

## Using Framer Motion Directly

For custom animations, use Framer Motion:

```tsx
import { motion } from 'framer-motion';
import { pageVariants, containerVariants, listItemVariants } from './utils/animations';

export function CustomAnimation() {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={pageVariants}
    >
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
      >
        Hover me!
      </motion.button>
    </motion.div>
  );
}
```

## Pre-built Animation Variants

Available animation presets in `utils/animations.ts`:

```typescript
// Page transitions
pageVariants - Slide up and fade in
containerVariants - Stagger children animations
cardVariants - Scale and fade with hover effect
buttonVariants - With hover and tap animations
modalVariants - Scale and fade for modals
backdropVariants - Fade animation for backdrops
slideInLeftVariants - Slide from left
slideInRightVariants - Slide from right
fadeInVariants - Simple fade
rotateVariants - Rotate and fade
pulseVariants - Infinite pulse
shimmerVariants - Loading shimmer effect
listItemVariants - Staggered list items
flipVariants - Card flip animation
successVariants - Success confirmation animation
```

## CSS Animations

Premium CSS animations are available in `index.css`:

```css
/* Page transitions */
pageSlideInUp - Slides page up on entry
pageSlideOutDown - Slides page down on exit
pageSlideInLeft - Slides from left
pageSlideInRight - Slides from right
fadeInScale - Fade with scale
fadeInScaleRotate - Fade with scale and rotation

/* Utility animations */
pulse - Pulsing effect
pulseScale - Pulse with scale
shimmer - Loading shimmer
float - Floating effect
floatSlow - Slow floating
floatInUp - Float in from below
floatInDown - Float in from above
bounce - Bouncing effect
bounceIn - Bounce in
bounceOut - Bounce out
spin - Continuous rotation
ripple - Button ripple effect
expandIn - Expand from center
colorPulse - Color pulsing
gradientShift - Animated gradient
glow - Glowing effect
cardFlip - Card flip
checkmark - Success checkmark
slideDrawerIn - Drawer slides in
slideDrawerOut - Drawer slides out
backdropFade - Backdrop fade
inputFocus - Input focus ring
underlineExpand - Underline expands
staggerIn - Stagger entrance
```

## Applying Animations to Existing Components

### To a button:
```tsx
<motion.button
  className="btn-primary"
  whileHover={{ scale: 1.05 }}
  whileTap={{ scale: 0.98 }}
>
  Click Me
</motion.button>
```

### To a card:
```tsx
<motion.div
  className="section-card"
  initial={{ opacity: 0, y: 10 }}
  whileInView={{ opacity: 1, y: 0 }}
  viewport={{ once: true }}
>
  Card content
</motion.div>
```

### To a list:
```tsx
<motion.ul 
  variants={containerVariants}
  initial="hidden"
  animate="visible"
>
  {items.map(item => (
    <motion.li key={item.id} variants={listItemVariants}>
      {item.name}
    </motion.li>
  ))}
</motion.ul>
```

## Responsive Animation Configuration

Animation durations automatically adjust based on device:

```typescript
const duration = getAnimationDuration(); // Returns device-appropriate duration

// Returns:
// Low-end: 150ms (faster animations)
// Standard: 350ms
// High-end: 600ms (slower, premium feel)
```

## Disabling Animations

Animations automatically disable for:
1. Users with `prefers-reduced-motion` enabled
2. Low-end devices (≤2 cores, ≤2GB RAM)
3. Poor network connections (2G/3G)

Manual override:
```css
@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

## Performance Tips

1. **Use `whileInView`** for animations that trigger on scroll:
   ```tsx
   <motion.div whileInView={{ opacity: 1 }} viewport={{ once: true }}>
   ```

2. **Use `will-change` CSS**: Already applied to buttons, badges, cards
   ```css
   .my-element {
     will-change: transform;
   }
   ```

3. **Limit staggered animations**:
   ```tsx
   <motion.div variants={containerVariants}>
     {/* Keep children < 10 items for smooth animation */}
   </motion.div>
   ```

4. **Use GPU acceleration**: CSS3 transforms and opacity are GPU-accelerated
   ```css
   transform: translateY(0); /* Good - uses GPU */
   left: 0; /* Bad - uses CPU */
   ```

## Examples

### Smooth Page Loading
```tsx
import { AnimatedPage } from './components/AnimatedPage';

export function Dashboard() {
  return (
    <AnimatedPage>
      <h1>Dashboard</h1>
      {/* Page fades in smoothly */}
    </AnimatedPage>
  );
}
```

### Animated List with Stagger
```tsx
<motion.ul variants={containerVariants} initial="hidden" animate="visible">
  {items.map(item => (
    <motion.li key={item.id} variants={listItemVariants}>
      {item.name}
    </motion.li>
  ))}
</motion.ul>
```

### Hover Effect on Cards
```tsx
<AnimatedCard className="section-card">
  <h3>Card Title</h3>
  <p>Hover over me for a smooth lift effect!</p>
</AnimatedCard>
```

## Browser Support

- **Chrome/Edge**: Full support
- **Firefox**: Full support
- **Safari**: Full support (iOS 13+)
- **Mobile**: Optimized for mobile with reduced animation on low-end devices

## Troubleshooting

**Animations not showing?**
- Check if `prefers-reduced-motion` is enabled in OS
- Check if device is detected as low-end
- Ensure component is wrapped with `motion.div`

**Animations too slow?**
- Check if high-end device (durations may be longer for premium feel)
- Adjust `getAnimationDuration()` if needed

**Performance issues?**
- Reduce number of animated children in stagger containers
- Use `whileInView` instead of `animate` for scroll-based animations
- Check browser DevTools Performance tab

## Documentation Links

- [Framer Motion Docs](https://www.framer.com/motion/)
- [CSS Animations MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_Animations)
- [Performance Detection](./performance.ts)
- [Animation Presets](./animations.ts)
