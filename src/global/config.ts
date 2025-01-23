/**
 * General configuration class for the shared-components library.
 *
 * The idea here is to abstract away any configuration items that the components need, e.g. environment variables,
 * source path locations, debug logging enable, etc., so that the consuming project can set up the library
 * however it needs, or simply run it with the default configuration by setting no overrides.
 */

/**
 * Global library configuration object type
 */
export type ConfigProps = {
  pdfWorkerSrcPath: string
}

/**
 * Default library configuration
 */
export const defaultConfig: ConfigProps = {
  pdfWorkerSrcPath: "/static/js/pdf.worker.min.mjs",
}

/**
 * Global configuration management
 */
export class Config {
  private static instance: Config
  private config: ConfigProps

  /** Initialise with the default configuration */
  private constructor() {
    console.log("Shared components config manager initialized with default configuration")
    this.config = { ...defaultConfig }
  }

  /**
   * Get the singleton instance of Config
   */
  public static getInstance(): Config {
    if (!Config.instance) {
      Config.instance = new Config()
    }
    return Config.instance
  }

  /**
   * Update the configuration with partial overrides.
   * @param overrides Partial configuration to override the defaults.
   */
  public setConfig(overrides: Partial<ConfigProps>): void {
    console.log("Shared components config overrides applied")
    this.config = { ...this.config, ...overrides }
  }

  /**
   * Get the current configuration object.
   * @returns The current configuration object.
   */
  public getConfig(): ConfigProps {
    return this.config
  }
}

/**
 * Export a pre-initialized instance for ease of use
 */
export const config: Config = Config.getInstance()
