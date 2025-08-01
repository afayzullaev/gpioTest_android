export interface GpioModule {
  /**
   * Экспорт GPIO пина для использования
   * @param gpio Номер GPIO пина
   * @returns Promise<boolean> - true если успешно
   */
  exportGpio(gpio: number): Promise<boolean>;

  /**
   * Отмена экспорта GPIO пина
   * @param gpio Номер GPIO пина
   * @returns Promise<boolean> - true если успешно
   */
  unexportGpio(gpio: number): Promise<boolean>;

  /**
   * Установить направление GPIO пина
   * @param gpio Номер GPIO пина
   * @param direction Направление: 'in' для входа, 'out' для выхода
   * @returns Promise<boolean> - true если успешно
   */
  setGpioDirection(gpio: number, direction: 'in' | 'out'): Promise<boolean>;

  /**
   * Установить значение GPIO пина
   * @param gpio Номер GPIO пина
   * @param value Значение: 0 или 1
   * @returns Promise<boolean> - true если успешно
   */
  setGpioValue(gpio: number, value: 0 | 1): Promise<boolean>;

  /**
   * Прочитать текущее значение GPIO пина
   * @param gpio Номер GPIO пина
   * @returns Promise<number> - значение пина (0 или 1)
   */
  getGpioValue(gpio: number): Promise<number>;

  /**
   * Получить текущее направление GPIO пина
   * @param gpio Номер GPIO пина
   * @returns Promise<string> - направление ('in' или 'out')
   */
  getGpioDirection(gpio: number): Promise<string>;
}

declare module 'react-native' {
  interface NativeModulesStatic {
    GpioModule: GpioModule;
  }
}