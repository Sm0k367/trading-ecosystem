// WebSocket Setup for Real-time Data
// This is a placeholder for future WebSocket integration

export class TradingWebSocket {
  private ws: WebSocket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;

  constructor(private url: string) {}

  connect(onMessage: (data: any) => void, onError?: (error: any) => void) {
    try {
      this.ws = new WebSocket(this.url);

      this.ws.onopen = () => {
        console.log('WebSocket connected');
        this.reconnectAttempts = 0;
      };

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          onMessage(data);
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };

      this.ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        if (onError) onError(error);
      };

      this.ws.onclose = () => {
        console.log('WebSocket disconnected');
        this.handleReconnect(onMessage, onError);
      };
    } catch (error) {
      console.error('Error creating WebSocket:', error);
      if (onError) onError(error);
    }
  }

  private handleReconnect(onMessage: (data: any) => void, onError?: (error: any) => void) {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      console.log(`Reconnecting... Attempt ${this.reconnectAttempts}`);
      setTimeout(() => {
        this.connect(onMessage, onError);
      }, this.reconnectDelay * this.reconnectAttempts);
    } else {
      console.error('Max reconnection attempts reached');
    }
  }

  send(data: any) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data));
    } else {
      console.error('WebSocket is not connected');
    }
  }

  disconnect() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  subscribe(channel: string, symbol?: string) {
    this.send({
      action: 'subscribe',
      channel,
      symbol,
    });
  }

  unsubscribe(channel: string, symbol?: string) {
    this.send({
      action: 'unsubscribe',
      channel,
      symbol,
    });
  }
}

// Mock WebSocket for development
export function createMockWebSocket() {
  return {
    connect: (onMessage: (data: any) => void) => {
      // Simulate price updates every 5 seconds
      setInterval(() => {
        onMessage({
          type: 'price_update',
          data: {
            symbol: 'BTC/USDT',
            price: 69420 + Math.random() * 1000 - 500,
            timestamp: Date.now(),
          },
        });
      }, 5000);
    },
    disconnect: () => {},
    subscribe: () => {},
    unsubscribe: () => {},
  };
}