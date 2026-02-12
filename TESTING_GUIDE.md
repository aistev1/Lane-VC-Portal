# Skeleton Loader Testing Guide

## 🧪 Manual Testing Steps

### 1. Theme Switching Test

#### Light Mode
1. Open the application
2. Navigate to Settings page
3. Change theme to "Light"
4. Navigate through all pages
5. **Verify**: Skeleton loaders use light gray colors (#E0E0E0, #F5F5F5)
6. **Check**: Shimmer animation is visible and smooth

#### Dark Mode
1. Navigate to Settings
2. Change theme to "Dark"
3. Navigate through all pages
4. **Verify**: Skeleton loaders use dark gray colors (#2A2A2A, #404040)
5. **Check**: Shimmer animation is visible and smooth

#### Auto Mode
1. Navigate to Settings
2. Change theme to "Auto"
3. **Verify**: Theme matches your system preference
4. Change system theme
5. **Verify**: Skeletons update automatically

### 2. Page-by-Page Verification

#### Home/Login Page
- **URL**: `/`
- **Expected**: Login form skeleton with logo placeholder
- **Duration**: ~800ms
- **Elements**: Logo skeleton, 2 input fields, button skeleton

#### Dashboard
- **URL**: `/dashboard`
- **Expected**: News feed + stats cards + document table
- **Duration**: API-driven
- **Elements**: 
  - News widget with 3 items
  - 4 stat cards (2x2 grid on desktop, 1 column on mobile)
  - Document table with 5 rows

#### Assets
- **URL**: `/assets`
- **Expected**: Portfolio layout with charts and news sidebar
- **Duration**: ~800ms
- **Elements**:
  - 3 stat cards
  - Large chart placeholder
  - Portfolio company cards
  - News feed sidebar with 3 items

#### Documents
- **URL**: `/documents`
- **Expected**: Document list with tabs
- **Duration**: API-driven
- **Elements**:
  - Tab bar with 4 tabs
  - 6 document items in list format

#### Profile
- **URL**: `/profile` or `/profileadmin`
- **Expected**: Profile header + sections
- **Duration**: ~600ms
- **Elements**:
  - Avatar circle
  - Personal info form (2 columns)
  - Investment overview cards

#### Settings
- **URL**: `/settings` or `/settingsadmin`
- **Expected**: Settings page with tabs
- **Duration**: ~500ms
- **Elements**:
  - 4 tab buttons
  - 5 setting input fields

#### Notifications
- **URL**: `/notifications` or `/notificationsadmin`
- **Expected**: Notification list
- **Duration**: ~600ms
- **Elements**:
  - 3 filter tabs
  - 5 notification items with avatars

#### Admin Dashboard
- **URL**: `/admin`
- **Expected**: Dashboard with stats and charts
- **Duration**: API-driven
- **Elements**:
  - 4 stat cards
  - Chart sections
  - Recent investors table

#### Analytics
- **URL**: `/analytics`
- **Expected**: Analytics dashboard
- **Duration**: API-driven
- **Elements**:
  - 4 stat cards
  - Multiple charts
  - Document breakdown

### 3. Responsive Testing

#### Desktop (1920x1080)
- [ ] All skeletons display in multi-column layouts
- [ ] Charts are full width
- [ ] Stats cards in 4-column grid

#### Tablet (768x1024)
- [ ] Skeletons adapt to 2-column layouts
- [ ] Charts remain readable
- [ ] Stats cards in 2-column grid

#### Mobile (375x667)
- [ ] All skeletons stack in single column
- [ ] Cards are full width
- [ ] Touch targets are adequate size

### 4. Animation Quality

#### Shimmer Effect
- [ ] Animation is smooth (no jank)
- [ ] Direction is left-to-right
- [ ] Speed feels natural (~1.8s duration)
- [ ] Repeats infinitely without pause

#### Theme Transitions
- [ ] Color changes are instant when switching themes
- [ ] No flashing or color artifacts
- [ ] Animation continues smoothly during theme change

### 5. Accessibility Testing

#### Reduced Motion
1. Enable "Reduce motion" in system settings
2. Navigate through pages
3. **Verify**: Skeletons use pulse animation instead of shimmer
4. **Check**: Animation is gentler (3s duration)

#### Screen Reader
1. Enable screen reader (NVDA/JAWS/VoiceOver)
2. Navigate to loading page
3. **Verify**: Loading state is announced
4. **Check**: Content loads and reader updates

### 6. Performance Testing

#### Load Time
- [ ] Skeletons appear immediately (<100ms)
- [ ] No layout shift when content loads
- [ ] Smooth transition from skeleton to content

#### Memory Usage
1. Open DevTools > Performance
2. Navigate through 5-10 pages
3. **Verify**: No memory leaks
4. **Check**: Smooth 60fps animation

### 7. Edge Cases

#### Slow Connection
1. Throttle network to "Slow 3G" in DevTools
2. Navigate to Dashboard
3. **Verify**: Skeleton shows immediately
4. **Check**: Skeleton visible for extended duration
5. **Verify**: Smooth transition when data arrives

#### Error States
1. Disconnect from internet
2. Navigate to Dashboard
3. **Verify**: Skeleton shows initially
4. **Check**: Error message replaces skeleton (not alongside it)

#### Empty Data
1. Navigate to page with no data
2. **Verify**: Skeleton shows during load
3. **Check**: "No data" message replaces skeleton

## ✅ Expected Results Summary

### All Pages Should:
- ✅ Show skeleton immediately on navigation
- ✅ Use correct theme colors (light/dark)
- ✅ Display smooth shimmer animation
- ✅ Match actual component layout
- ✅ Transition smoothly to real content
- ✅ Work on all screen sizes
- ✅ Respect accessibility preferences

### Common Issues to Watch For:
- ❌ Skeleton appears after delay
- ❌ Colors don't change with theme
- ❌ Layout shift when content loads
- ❌ Janky or stuttering animation
- ❌ Skeleton and content visible simultaneously
- ❌ Wrong skeleton type for page

## 🐛 Troubleshooting

### Skeleton Not Showing
**Cause**: Loading state not set properly
**Fix**: Check useState initialization and loading logic

### Wrong Colors
**Cause**: Theme attribute not applied
**Fix**: Verify `data-theme` attribute on `<html>` element

### Layout Mismatch
**Cause**: Skeleton doesn't match component structure
**Fix**: Update skeleton to match actual component grid/flex layout

### No Animation
**Cause**: CSS not loaded or `prefers-reduced-motion` enabled
**Fix**: Check skeleton.css import and system motion settings

## 📊 Test Coverage Checklist

### User Pages
- [ ] Home (Login)
- [ ] Dashboard
- [ ] Assets
- [ ] Documents
- [ ] Profile
- [ ] Settings
- [ ] Notifications

### Admin Pages
- [ ] Admin Dashboard
- [ ] Analytics
- [ ] Investors Admin
- [ ] Documents Admin
- [ ] Profile Admin
- [ ] Settings Admin
- [ ] Notifications Admin

### Themes
- [ ] Light mode
- [ ] Dark mode
- [ ] Auto mode (follows system)

### Devices
- [ ] Desktop (>1024px)
- [ ] Tablet (768-1024px)
- [ ] Mobile (<768px)

### Accessibility
- [ ] Reduced motion support
- [ ] Screen reader compatibility
- [ ] Keyboard navigation

## 🎯 Success Criteria

All tests pass when:
1. **Every page** displays appropriate skeleton on load
2. **Theme switching** updates skeleton colors instantly
3. **Animations** are smooth across all devices
4. **Transitions** from skeleton to content are seamless
5. **Accessibility** features work correctly
6. **No errors** in browser console
7. **Performance** remains smooth (60fps)

## 📝 Reporting Issues

If you find issues, report with:
- Page/route where issue occurs
- Current theme (light/dark/auto)
- Browser and version
- Device type and screen size
- Steps to reproduce
- Screenshots/video if possible
