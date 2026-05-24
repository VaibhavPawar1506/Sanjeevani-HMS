# CuraFlow Mobile

React Native foundation for the patient mobile app, built with Expo.

## Included

- patient login
- secure session restore with AsyncStorage
- bottom-tab navigation
- dashboard
- appointments
- records
- bills
- profile
- shared API client aligned with the Spring Boot backend

## Run

```powershell
cd "d:\Final_project\mobile-app"
npm install
npm run start
```

## Backend URL

Update `src/services/api.js` if you run on:

- Android emulator: `http://10.0.2.2:10000/api`
- iOS simulator: `http://localhost:10000/api`
- physical device: use your computer LAN IP, for example `http://192.168.1.15:10000/api`
