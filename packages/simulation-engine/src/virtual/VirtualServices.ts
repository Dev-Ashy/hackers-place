// ============================================================================
// VIRTUAL SERVICES - Simulated network services running on machines
// ============================================================================
// Each service handles connections and produces output based on its
// configuration. Services are stateful and can be started/stopped.
// ============================================================================

import type { ServiceConfig, ServiceState, ServiceId } from '../types/machine.js';

export class VirtualServices {
  private services: Map<ServiceId, ServiceConfig>;

  constructor(services: ServiceConfig[]) {
    this.services = new Map();
    for (const svc of services) {
      this.services.set(svc.id, JSON.parse(JSON.stringify(svc)));
    }
  }

  // ---------------------------------------------------------------------------
  // Query Operations
  // ---------------------------------------------------------------------------

  getById(id: ServiceId): ServiceConfig | undefined {
    return this.services.get(id);
  }

  getByPort(port: number): ServiceConfig | undefined {
    for (const svc of this.services.values()) {
      if (svc.port === port) return svc;
    }
    return undefined;
  }

  getByName(name: string): ServiceConfig | undefined {
    for (const svc of this.services.values()) {
      if (svc.name === name || svc.displayName === name) return svc;
    }
    return undefined;
  }

  getAll(): ServiceConfig[] {
    return Array.from(this.services.values());
  }

  getRunning(): ServiceConfig[] {
    return Array.from(this.services.values()).filter((s) => s.state === 'listening');
  }

  // ---------------------------------------------------------------------------
  // State Operations
  // ---------------------------------------------------------------------------

  start(id: ServiceId): void {
    const svc = this.services.get(id);
    if (svc) {
      svc.state = 'listening';
    }
  }

  stop(id: ServiceId): void {
    const svc = this.services.get(id);
    if (svc) {
      svc.state = 'stopped';
    }
  }

  isRunning(id: ServiceId): boolean {
    const svc = this.services.get(id);
    return svc?.state === 'listening';
  }

  // ---------------------------------------------------------------------------
  // Connection Handling
  // ---------------------------------------------------------------------------

  /**
   * Simulate connecting to a service. Returns the banner/response.
   */
  connect(port: number, data?: string): ServiceResponse {
    const service = this.getByPort(port);
    if (!service) {
      return {
        success: false,
        service: null,
        banner: '',
        output: `Connection refused on port ${port}`,
      };
    }

    if (service.state !== 'listening') {
      return {
        success: false,
        service: service.name,
        banner: '',
        output: `Service ${service.name} is not running`,
      };
    }

    return {
      success: true,
      service: service.name,
      banner: service.banner,
      output: service.banner,
      version: service.version,
    };
  }

  // ---------------------------------------------------------------------------
  // Nmap Info
  // ---------------------------------------------------------------------------

  /**
   * Get service info formatted for nmap output.
   */
  getNmapInfo(port: number): { service: string; version: string; banner: string } | null {
    const svc = this.getByPort(port);
    if (!svc || svc.state !== 'listening') return null;

    return {
      service: svc.name,
      version: svc.version,
      banner: svc.banner,
    };
  }

  // ---------------------------------------------------------------------------
  // Serialization
  // ---------------------------------------------------------------------------

  getState(): ServiceConfig[] {
    return Array.from(this.services.values()).map((s) => JSON.parse(JSON.stringify(s)));
  }
}

// ---------------------------------------------------------------------------
// Service Response
// ---------------------------------------------------------------------------

export interface ServiceResponse {
  success: boolean;
  service: string | null;
  banner: string;
  output: string;
  version?: string;
  data?: any;
}
