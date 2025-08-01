# GPIO Module для React Native

Этот модуль позволяет управлять GPIO портами Android устройства из React Native приложения.

## Требования

- Android устройство с root правами
- Expo development build
- Доступ к `/sys/class/gpio/`

## Установка

Модуль уже интегрирован в проект. Для сборки приложения:

```bash
# Собрать и запустить на Android
npm run android

# Или создать development build
expo run:android
```

## API

### GpioModule (Native Module)

```javascript
import { NativeModules } from 'react-native';
const { GpioModule } = NativeModules;
```

#### Методы:

- `exportGpio(gpio: number): Promise<boolean>` - Экспорт GPIO пина
- `unexportGpio(gpio: number): Promise<boolean>` - Отмена экспорта GPIO пина
- `setGpioDirection(gpio: number, direction: 'in' | 'out'): Promise<boolean>` - Установка направления
- `setGpioValue(gpio: number, value: 0 | 1): Promise<boolean>` - Установка значения
- `getGpioValue(gpio: number): Promise<number>` - Чтение значения
- `getGpioDirection(gpio: number): Promise<string>` - Получение направления

### GpioController (Утилитарный класс)

```javascript
import { GpioController } from './utils/gpio';

const gpio = new GpioController(18);
await gpio.initialize('out');
await gpio.setHigh();
```

#### Методы:

- `initialize(direction: 'in' | 'out')` - Инициализация пина
- `setHigh()` - Установить HIGH (1)
- `setLow()` - Установить LOW (0)
- `toggle()` - Переключить состояние
- `read()` - Прочитать значение
- `cleanup()` - Освободить пин

## Пример использования

```javascript
import React, { useEffect } from 'react';
import { GpioController } from './utils/gpio';

export default function App() {
  useEffect(() => {
    const setupGpio = async () => {
      const led = new GpioController(81); // Используем GPIO 81 (IO 101)
      await led.initialize('out');
      
      // Мигание LED
      setInterval(async () => {
        await led.toggle();
      }, 1000);
    };
    
    setupGpio();
  }, []);

  return (
    // ... UI components
  );
}
```

## Конфигурация GPIO пинов

Приложение настроено для работы с GPIO пинами 81-85:

| IO Pin | GPIO | Назначение |
|--------|------|------------|
| IO 101 | GPIO 81 | Выход |
| IO 102 | GPIO 83 | Выход |
| IO 103 | GPIO 82 | Выход |
| IO 104 | GPIO 84 | Выход |
| IO 105 | GPIO 85 | Выход |

## Важные замечания

1. **Root права**: Модуль требует root права для доступа к GPIO
2. **Права доступа**: Убедитесь что `/sys/class/gpio/` доступен для записи
3. **Очистка ресурсов**: Всегда вызывайте `cleanup()` или `unexportGpio()` при завершении работы
4. **Номера GPIO**: Используются GPIO 81, 82, 83, 84, 85 соответствующие IO 101-105

## Интерфейс приложения

Приложение предоставляет:
- **Панель управления всеми пинами**: Переключить все, установить все в HIGH/LOW
- **Индивидуальное управление**: Каждый GPIO пин имеет свои кнопки Toggle, HIGH, LOW
- **Визуальная индикация**: Текущее состояние каждого пина (HIGH/LOW) с цветовой индикацией
- **Отображение соответствия**: IO номер для каждого GPIO пина

## Отладка

Для проверки доступности GPIO:

```bash
# В терминале устройства с root правами
su
ls /sys/class/gpio/
echo 18 > /sys/class/gpio/export
ls /sys/class/gpio/gpio18/
```

## Безопасность

⚠️ **Внимание**: Неправильное использование GPIO может повредить устройство. Всегда проверяйте напряжение и ток перед подключением внешних устройств.