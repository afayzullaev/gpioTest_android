import { NativeModules } from 'react-native';
import type { GpioModule } from '../types/gpio';

const { GpioModule } = NativeModules as { GpioModule: GpioModule };

/**
 * Утилитарный класс для работы с GPIO портами
 */
export class GpioController {
  private gpio: number;

  constructor(gpioPin: number) {
    this.gpio = gpioPin;
  }

  /**
   * Инициализация GPIO пина
   * @param direction Направление: 'in' для входа, 'out' для выхода
   */
  async initialize(direction: 'in' | 'out'): Promise<void> {
    try {
      await GpioModule.exportGpio(this.gpio);
      await GpioModule.setGpioDirection(this.gpio, direction);
    } catch (error) {
      throw new Error(`Failed to initialize GPIO ${this.gpio}: ${error}`);
    }
  }

  /**
   * Установить высокий уровень (1)
   */
  async setHigh(): Promise<void> {
    await GpioModule.setGpioValue(this.gpio, 1);
  }

  /**
   * Установить низкий уровень (0)
   */
  async setLow(): Promise<void> {
    await GpioModule.setGpioValue(this.gpio, 0);
  }

  /**
   * Переключить состояние пина
   */
  async toggle(): Promise<void> {
    const currentValue = await GpioModule.getGpioValue(this.gpio);
    await GpioModule.setGpioValue(this.gpio, currentValue === 1 ? 0 : 1);
  }

  /**
   * Прочитать значение пина
   */
  async read(): Promise<number> {
    return await GpioModule.getGpioValue(this.gpio);
  }

  /**
   * Получить направление пина
   */
  async getDirection(): Promise<string> {
    return await GpioModule.getGpioDirection(this.gpio);
  }

  /**
   * Освободить GPIO пин
   */
  async cleanup(): Promise<void> {
    try {
      await GpioModule.unexportGpio(this.gpio);
    } catch (error) {
      console.warn(`Failed to cleanup GPIO ${this.gpio}: ${error}`);
    }
  }
}

export default GpioModule;