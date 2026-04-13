# How to Publish Your Mobile App to Expo for Portfolio Previews

This guide will help you publish your React Native mobile applications to Expo so they can be embedded as live previews in your portfolio.

## Prerequisites

1. **Node.js** installed on your computer
2. **Expo CLI** installed globally: `npm install -g @expo/cli`
3. **Expo account** - Sign up at [expo.dev](https://expo.dev)

## Step 1: Prepare Your React Native Project

### Option A: Create a New Expo Project

```bash
# Create new Expo project
npx create-expo-app MyMobileApp
cd MyMobileApp

# Start development
npx expo start
```

### Option B: Convert Existing React Native Project

```bash
# Install Expo in existing project
npx install-expo-modules@latest

# Initialize Expo
npx expo install --fix
```

## Step 2: Test Your App Locally

```bash
# Start the development server
npx expo start

# Test on:
# - Expo Go app (scan QR code)
# - iOS Simulator
# - Android Emulator
# - Web browser
```

## Step 3: Login to Expo

```bash
# Login to your Expo account
npx expo login

# Check login status
npx expo whoami
```

## Step 4: Configure Your App

Edit `app.json` or `app.config.js`:

```json
{
  "expo": {
    "name": "My Mobile App",
    "slug": "my-mobile-app",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/icon.png",
    "userInterfaceStyle": "light",
    "splash": {
      "image": "./assets/splash.png",
      "resizeMode": "contain",
      "backgroundColor": "#ffffff"
    },
    "assetBundlePatterns": ["**/*"],
    "ios": {
      "supportsTablet": true
    },
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/adaptive-icon.png",
        "backgroundColor": "#FFFFFF"
      }
    },
    "web": {
      "favicon": "./assets/favicon.png"
    }
  }
}
```

## Step 5: Publish to Expo

```bash
# Publish your app
npx expo publish

# Or use the newer EAS Update (recommended)
npx expo install expo-updates
npx eas update --auto
```

## Step 6: Get Your Expo Snack URL

### Method 1: Expo Snack (Recommended for Portfolio)

1. Go to [snack.expo.dev](https://snack.expo.dev)
2. Create a new Snack
3. Copy your project files to the Snack
4. Save and get the share URL

Example: `https://snack.expo.dev/@yourusername/projectname`

### Method 2: Expo Go Share URL

After publishing, you'll get a URL like:
`exp://exp.host/@yourusername/my-mobile-app`

## Step 7: Add to Your Portfolio

Update your `projects.json`:

```json
{
  "id": "my-mobile-app",
  "title": "My Mobile App",
  "description": "A React Native mobile application",
  "detailedDescription": "Detailed description of your app features and functionality",
  "techStack": ["React Native", "Expo", "JavaScript"],
  "category": "Mobile App",
  "status": "live",
  "featured": true,
  "githubUrl": "https://github.com/yourusername/my-mobile-app",
  "expoUrl": "https://snack.expo.dev/@yourusername/my-mobile-app",
  "thumbnail": "images/app-thumb.jpg",
  "screenshots": ["images/app-1.jpg", "images/app-2.jpg"],
  "codeSnippets": [
    {
      "title": "Main App Component",
      "language": "jsx",
      "code": "import React from 'react';\nimport { Text, View, StyleSheet } from 'react-native';\n\nexport default function App() {\n  return (\n    <View style={styles.container}>\n      <Text>Hello World!</Text>\n    </View>\n  );\n}\n\nconst styles = StyleSheet.create({\n  container: {\n    flex: 1,\n    justifyContent: 'center',\n    alignItems: 'center',\n  },\n});"
    }
  ]
}
```

## Step 8: Test Portfolio Integration

1. **Reload your portfolio**
2. **Navigate to Mobile App category**
3. **Click "View Expo" button**
4. **Verify the app loads in the modal with 600px height**

## Best Practices for Portfolio Demos

### 1. **Optimize for Web Preview**

```javascript
// Add web-specific optimizations
import { Platform } from "react-native";

const styles = StyleSheet.create({
  container: {
    flex: 1,
    ...Platform.select({
      web: {
        maxWidth: 400,
        alignSelf: "center",
      },
    }),
  },
});
```

### 2. **Include Demo Data**

```javascript
// Add sample data for demos
const DEMO_DATA = [
  { id: 1, title: "Sample Item 1" },
  { id: 2, title: "Sample Item 2" },
  { id: 3, title: "Sample Item 3" },
];
```

### 3. **Add Loading States**

```javascript
const [loading, setLoading] = useState(true);

useEffect(() => {
  // Simulate app initialization
  setTimeout(() => setLoading(false), 2000);
}, []);
```

### 4. **Make it Interactive**

- Add clickable buttons
- Include navigation examples
- Show different screens/features
- Add animations and transitions

## Troubleshooting

### Common Issues:

1. **App not loading in iframe**

   - Check if Expo URL is correct
   - Verify app is published successfully
   - Try using Expo Snack instead

2. **Blank screen in preview**

   - Check console for errors
   - Verify all dependencies are included
   - Test locally first

3. **Slow loading**
   - Optimize images and assets
   - Remove unnecessary dependencies
   - Use lazy loading for components

### Expo CLI Commands Reference:

```bash
# Check Expo status
npx expo doctor

# Clear cache
npx expo r -c

# Update Expo SDK
npx expo upgrade

# View published apps
npx expo publish:history

# Set up EAS (newer deployment method)
npx eas build:configure
```

## Example Mobile Apps for Portfolio

### 1. **Todo App**

- Basic CRUD operations
- Local storage
- Clean UI

### 2. **Weather App**

- API integration
- Location services
- Dynamic content

### 3. **Calculator**

- Mathematical operations
- State management
- Responsive design

### 4. **Photo Gallery**

- Image handling
- Navigation
- Grid layouts

## Next Steps

1. **Create multiple mobile apps** for your portfolio
2. **Publish each to Expo Snack**
3. **Add them to projects.json**
4. **Test all previews work correctly**
5. **Update descriptions and code snippets**

Your mobile apps will now be accessible as live, interactive previews directly in your portfolio! 🚀📱
