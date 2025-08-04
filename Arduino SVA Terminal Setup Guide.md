# Arduino SVA Terminal Setup Guide

## Required Libraries

To compile and run the SVA Arduino code, you need to install the following libraries in your Arduino IDE:

### 1. Display Libraries
- **Adafruit GFX Library** - For graphics functions
- **Adafruit ILI9341** - For TFT display control
  
Install via Arduino IDE: `Sketch > Include Library > Manage Libraries`
Search for "Adafruit GFX" and "Adafruit ILI9341" and install both.

### 2. Fingerprint Sensor Library
- **Adafruit Fingerprint Sensor Library**

Install via Arduino IDE: `Sketch > Include Library > Manage Libraries`
Search for "Adafruit Fingerprint" and install.

### 3. WiFi and HTTP Libraries
- **WiFi** - Usually built-in with ESP32/ESP8266 boards
- **HTTPClient** - For making HTTP requests
- **ArduinoJson** - For JSON parsing

Install ArduinoJson via Library Manager.

### 4. Camera Library
For the OV7670 camera, you may need a custom library or implement the interface manually. The provided code includes a basic framework.

## Hardware Connections

### TFT 2.8" Display (ILI9341)
```
TFT Pin  -> Arduino Mega Pin
VCC      -> 3.3V
GND      -> GND
CS       -> Pin 10
RESET    -> Pin 8
DC       -> Pin 9
MOSI     -> Pin 11
SCK      -> Pin 13
MISO     -> Pin 12
```

### Fingerprint Sensor
```
Sensor Pin -> Arduino Mega Pin
VCC        -> 5V
GND        -> GND
TX         -> Pin 18 (RX)
RX         -> Pin 19 (TX)
```

### OV7670 Camera Module
```
Camera Pin -> Arduino Mega Pin
VCC        -> 3.3V
GND        -> GND
VSYNC      -> Pin 2
HREF       -> Pin 3
PCLK       -> Pin 4
XCLK       -> Pin 5
D0-D7      -> Pins 22-29
SDA        -> Pin 20 (I2C)
SCL        -> Pin 21 (I2C)
```

### ESP8266 WiFi Module (if using separate module)
```
ESP8266 Pin -> Arduino Mega Pin
VCC         -> 3.3V
GND         -> GND
TX          -> Pin 16 (RX2)
RX          -> Pin 17 (TX2)
```

## Configuration Steps

1. **Update WiFi Credentials**
   ```cpp
   const char* ssid = "YOUR_WIFI_SSID";
   const char* password = "YOUR_WIFI_PASSWORD";
   ```

2. **Update Server URL**
   ```cpp
   const char* serverURL = "http://your-server.com/api";
   ```
   Replace with your actual server URL where the Flask application is running.

3. **Compile and Upload**
   - Select "Arduino Mega 2560" as your board
   - Select the correct COM port
   - Compile and upload the code

## Testing the System

1. **Power on the Arduino**
   - The system should display a welcome screen
   - It should attempt to connect to WiFi

2. **Test Face Detection**
   - Stand in front of the camera
   - The system should capture an image and send it to the server

3. **Test Fingerprint**
   - If a student is found and registered, place finger on sensor
   - The system should verify the fingerprint and log attendance

## Troubleshooting

### Common Issues:

1. **WiFi Connection Failed**
   - Check SSID and password
   - Ensure WiFi network is available
   - Check ESP8266 connections

2. **Display Not Working**
   - Verify TFT connections
   - Check power supply (3.3V for display)
   - Ensure correct library versions

3. **Camera Not Responding**
   - OV7670 is complex to interface
   - Check all connections
   - Verify 3.3V power supply
   - May need additional pull-up resistors

4. **Fingerprint Sensor Issues**
   - Check baud rate (57600)
   - Verify TX/RX connections
   - Ensure 5V power supply

### Debug Tips:

- Use Serial Monitor to see debug messages
- Check HTTP response codes
- Verify JSON parsing
- Test each component individually

## Advanced Features

The provided code includes:
- State machine for robust operation
- Error handling and recovery
- Automatic retry mechanisms
- Centered text display functions
- Modular design for easy modification

## Security Considerations

- Use HTTPS in production
- Implement proper authentication
- Encrypt sensitive data transmission
- Regular security updates

