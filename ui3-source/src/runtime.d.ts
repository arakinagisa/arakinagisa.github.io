declare module "suite-runtime" {
  export function mount(node: import("react").ReactNode): void;
  export function useSuiteWatch(id: string | null, ui: number): void;
  export const Survey: import("react").ComponentType<{
    room: string;
    epoch: number;
    accessKey?: string;
    reviewOnly?: boolean;
    gender: string;
  }>;
  interface Channel {
    on(type: string, filter: { event: string }, callback: () => void): Channel;
    subscribe(): void;
    send(event: object): Promise<unknown>;
  }
  export const db: {
    rpc<T>(name: string, args: object): Promise<{ data: T; error: unknown }>;
    channel(name: string): Channel;
    removeChannel(channel: Channel): Promise<unknown>;
  };
}
