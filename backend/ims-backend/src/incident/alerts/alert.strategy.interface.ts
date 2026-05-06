export interface AlertStrategy {
  send(incident: {
    id: string;
    componentId: string;
    severity: string;
    title: string;
  }): void;
}
