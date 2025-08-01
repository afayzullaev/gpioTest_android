import './global.css';
import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { GpioController } from './utils/gpio';

interface GpioPin {
  gpio: number;
  io: number;
  controller: GpioController | null;
  value: number;
}

export default function App() {
  const [gpioPins, setGpioPins] = useState<GpioPin[]>([
    { gpio: 81, io: 1, controller: null, value: 0 },
    { gpio: 83, io: 2, controller: null, value: 0 },
    { gpio: 82, io: 3, controller: null, value: 0 },
    { gpio: 84, io: 4, controller: null, value: 0 },
    { gpio: 85, io: 5, controller: null, value: 0 },
  ]);
  const [isInitialized, setIsInitialized] = useState<boolean>(false);
  const [allHigh, setAllHigh] = useState<boolean>(false);

  useEffect(() => {
    const controllers: GpioController[] = [];
    const gpioNumbers = [81, 83, 82, 84, 85];
    const ioNumbers = [101, 102, 103, 104, 105];

    const initializeGpios = async () => {
      try {
        const updatedPins = await Promise.all(
          gpioNumbers.map(async (gpio, index) => {
            const controller = new GpioController(gpio);
            await controller.initialize('out');
            controllers.push(controller);
            return { gpio, io: ioNumbers[index], controller, value: 0 };
          })
        );

        setGpioPins(updatedPins);
        setIsInitialized(true);
        Alert.alert('Успех', 'Все GPIO пины успешно инициализированы');
      } catch (error) {
        Alert.alert('Ошибка', `Не удалось инициализировать GPIO: ${error}`);
      }
    };

    initializeGpios();

    return () => {
      const cleanup = async () => {
        try {
          await Promise.all(controllers.map(controller => controller.cleanup()));
        } catch (error) {
          console.warn('Cleanup error:', error);
        }
      };
      cleanup();
    };
  }, []);

  const updatePinValue = async (gpio: number) => {
    const pin = gpioPins.find(p => p.gpio === gpio);
    if (!pin?.controller) return;

    try {
      const value = await pin.controller.read();
      setGpioPins(prev => 
        prev.map(p => p.gpio === gpio ? { ...p, value } : p)
      );
    } catch (error) {
      console.warn(`Не удалось прочитать GPIO ${gpio}:`, error);
    }
  };

  const togglePin = async (gpio: number) => {
    const pin = gpioPins.find(p => p.gpio === gpio);
    if (!pin?.controller) return;

    try {
      await pin.controller.toggle();
      await updatePinValue(gpio);
    } catch (error) {
      Alert.alert('Ошибка', `Не удалось переключить GPIO ${gpio}: ${error}`);
    }
  };

  const setPinHigh = async (gpio: number) => {
    const pin = gpioPins.find(p => p.gpio === gpio);
    if (!pin?.controller) return;

    try {
      await pin.controller.setHigh();
      await updatePinValue(gpio);
    } catch (error) {
      Alert.alert('Ошибка', `Не удалось установить GPIO ${gpio} в HIGH: ${error}`);
    }
  };

  const setPinLow = async (gpio: number) => {
    const pin = gpioPins.find(p => p.gpio === gpio);
    if (!pin?.controller) return;

    try {
      await pin.controller.setLow();
      await updatePinValue(gpio);
    } catch (error) {
      Alert.alert('Ошибка', `Не удалось установить GPIO ${gpio} в LOW: ${error}`);
    }
  };

  const setAllPins = async (value: 0 | 1) => {
    try {
      await Promise.all(
        gpioPins.map(async (pin) => {
          if (pin.controller) {
            if (value === 1) {
              await pin.controller.setHigh();
            } else {
              await pin.controller.setLow();
            }
          }
        })
      );

      // Обновляем значения всех пинов
      await Promise.all(gpioPins.map(pin => updatePinValue(pin.gpio)));
      setAllHigh(value === 1);
    } catch (error) {
      Alert.alert('Ошибка', `Не удалось установить все пины в ${value === 1 ? 'HIGH' : 'LOW'}: ${error}`);
    }
  };

  const toggleAllPins = async () => {
    await setAllPins(allHigh ? 0 : 1);
  };

  return (
    <ScrollView className="flex-1 bg-gray-100">
      <View className="p-4">
        <Text className="text-3xl font-bold mb-6 text-center text-gray-800">
          GPIO Control Panel
        </Text>
        
        {!isInitialized ? (
          <View className="bg-yellow-100 p-4 rounded-lg mb-6">
            <Text className="text-yellow-800 text-center">Инициализация GPIO...</Text>
          </View>
        ) : (
          <View className="bg-green-100 p-4 rounded-lg mb-6">
            <Text className="text-green-800 text-center">GPIO 81-85 готовы к работе</Text>
          </View>
        )}

        {/* Управление всеми пинами */}
        <View className="bg-white p-4 rounded-lg shadow-md mb-6">
          <Text className="text-xl font-bold mb-4 text-center">Управление всеми пинами</Text>
          <View className="flex-row space-x-2">
            <TouchableOpacity 
              className="bg-blue-500 p-3 rounded-lg flex-1"
              onPress={toggleAllPins}
              disabled={!isInitialized}
            >
              <Text className="text-white text-center font-bold">
                Переключить все
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              className="bg-green-500 p-3 rounded-lg flex-1"
              onPress={() => setAllPins(1)}
              disabled={!isInitialized}
            >
              <Text className="text-white text-center font-bold">
                Все HIGH
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              className="bg-red-500 p-3 rounded-lg flex-1"
              onPress={() => setAllPins(0)}
              disabled={!isInitialized}
            >
              <Text className="text-white text-center font-bold">
                Все LOW
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Индивидуальные пины */}
        {gpioPins.map((pin) => (
          <View key={pin.gpio} className="bg-white p-4 rounded-lg shadow-md mb-4">
            <View className="flex-row items-center justify-between mb-3">
              <View>
                <Text className="text-lg font-bold">GPIO {pin.gpio}</Text>
                <Text className="text-sm text-gray-600">IO {pin.io}</Text>
              </View>
              <View className={`px-3 py-1 rounded-full ${pin.value === 1 ? 'bg-green-500' : 'bg-red-500'}`}>
                <Text className="text-white font-bold">
                  {pin.value === 1 ? 'HIGH' : 'LOW'}
                </Text>
              </View>
            </View>
            
            <View className="flex-row space-x-2">
              <TouchableOpacity 
                className="bg-blue-500 p-2 rounded-lg flex-1"
                onPress={() => togglePin(pin.gpio)}
                disabled={!isInitialized}
              >
                <Text className="text-white text-center font-bold text-sm">
                  Toggle
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                className="bg-green-500 p-2 rounded-lg flex-1"
                onPress={() => setPinHigh(pin.gpio)}
                disabled={!isInitialized}
              >
                <Text className="text-white text-center font-bold text-sm">
                  HIGH
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                className="bg-red-500 p-2 rounded-lg flex-1"
                onPress={() => setPinLow(pin.gpio)}
                disabled={!isInitialized}
              >
                <Text className="text-white text-center font-bold text-sm">
                  LOW
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}

        <View className="bg-blue-50 p-4 rounded-lg mt-4">
          <Text className="text-sm text-gray-600 text-center">
            GPIO 81, 83, 82, 84, 85 настроены как выходы{'\n'}
            Соответствуют IO 101, 102, 103, 104, 105{'\n'}
            Требуются root права
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}
