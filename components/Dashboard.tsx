import React, { useState, useRef, useCallback } from 'react';
import {
  MoreVertical,
  Minimize2,
  Maximize2,
  X,
  Plus,
  ShoppingCart,
  TrendingUp,
  Users,
  DollarSign,
  Package,
  BarChart3,
  Activity,
  Star,
  Save,
  RefreshCw,
} from 'lucide-react';

// Type definitions
interface OrderItem {
  id: number;
  customer: string;
  amount: string;
  status: string;
}

interface MetricContent {
  value: string;
  change: string;
  period: string;
}

interface ChartContent {
  visitors: string;
  pageViews: string;
  bounceRate: string;
}

type CardContent = MetricContent | OrderItem[] | ChartContent;

interface CardTemplate {
  id: string;
  title: string;
  type: 'metric' | 'list' | 'chart';
  icon: React.ComponentType<{ className?: string }>;
  content: CardContent;
}

interface DashboardCard extends CardTemplate {
  x: number;
  y: number;
  width: number;
  height: number;
  minimized: boolean;
}

interface DragState {
  isDragging: boolean;
  isResizing: boolean;
  draggedCard: string | null;
  resizedCard: string | null;
  startX: number;
  startY: number;
  startWidth: number;
  startHeight: number;
  offsetX?: number;
  offsetY?: number;
}

// In-memory storage for Claude.ai environment (replace with localStorage in real environment)
let memoryStorage: Record<string, string> = {};

// Custom hook that mimics useLocalStorage behavior
const useLocalStorage = <T>(
  key: string,
  initialValue: T
): [T, (value: T | ((val: T) => T)) => void] => {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      // In a real environment, you would use:
      // const item = window.localStorage.getItem(key);
      // return item ? JSON.parse(item) : initialValue;

      // For Claude.ai environment, use memory storage:
      const item = memoryStorage[key];
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(`Error reading ${key} from storage:`, error);
      return initialValue;
    }
  });

  const setValue = useCallback(
    (value: T | ((val: T) => T)) => {
      try {
        const valueToStore =
          value instanceof Function ? value(storedValue) : value;
        setStoredValue(valueToStore);

        // In a real environment, you would use:
        // window.localStorage.setItem(key, JSON.stringify(valueToStore));

        // For Claude.ai environment, use memory storage:
        memoryStorage[key] = JSON.stringify(valueToStore);
      } catch (error) {
        console.error(`Error saving ${key} to storage:`, error);
      }
    },
    [key, storedValue]
  );

  return [storedValue, setValue];
};

// Sample data for different card types
const cardTemplates: CardTemplate[] = [
  {
    id: 'sales',
    title: 'Sales Overview',
    type: 'metric',
    icon: DollarSign,
    content: {
      value: '$24,580',
      change: '+12%',
      period: 'This month',
    } as MetricContent,
  },
  {
    id: 'orders',
    title: 'Recent Orders',
    type: 'list',
    icon: ShoppingCart,
    content: [
      { id: 1, customer: 'John Doe', amount: '$89.99', status: 'Shipped' },
      {
        id: 2,
        customer: 'Jane Smith',
        amount: '$156.50',
        status: 'Processing',
      },
      {
        id: 3,
        customer: 'Mike Johnson',
        amount: '$299.99',
        status: 'Delivered',
      },
    ] as OrderItem[],
  },
  {
    id: 'analytics',
    title: 'Traffic Analytics',
    type: 'chart',
    icon: TrendingUp,
    content: {
      visitors: '12,345',
      pageViews: '45,678',
      bounceRate: '2.4%',
    } as ChartContent,
  },
  {
    id: 'customers',
    title: 'Top Customers',
    type: 'metric',
    icon: Users,
    content: {
      value: '1,247',
      change: '+8%',
      period: 'Active users',
    } as MetricContent,
  },
];

const defaultCards: DashboardCard[] = [
  {
    ...cardTemplates[0],
    x: 0,
    y: 0,
    width: 300,
    height: 200,
    minimized: false,
  },
  {
    ...cardTemplates[1],
    x: 320,
    y: 0,
    width: 350,
    height: 300,
    minimized: false,
  },
  {
    ...cardTemplates[2],
    x: 0,
    y: 220,
    width: 300,
    height: 250,
    minimized: false,
  },
  {
    ...cardTemplates[3],
    x: 320,
    y: 320,
    width: 280,
    height: 180,
    minimized: false,
  },
];

const Dashboard: React.FC = () => {
  // Use custom localStorage hook for dashboard configuration
  const [cards, setCards] = useLocalStorage<DashboardCard[]>(
    'dashboard_cards',
    defaultCards
  );
  const [lastSaved, setLastSaved] = useState<string>(
    new Date().toLocaleTimeString()
  );

  const [dragState, setDragState] = useState<DragState>({
    isDragging: false,
    isResizing: false,
    draggedCard: null,
    resizedCard: null,
    startX: 0,
    startY: 0,
    startWidth: 0,
    startHeight: 0,
  });

  const dashboardRef = useRef<HTMLDivElement>(null);

  // Save configuration manually
  const saveConfig = (): void => {
    setCards(cards); // This triggers the localStorage save
    setLastSaved(new Date().toLocaleTimeString());
  };

  // Reset to default configuration
  const resetConfig = (): void => {
    setCards(defaultCards);
    setLastSaved(new Date().toLocaleTimeString());
  };

  // Add new card
  const addCard = (template: CardTemplate): void => {
    const newCard: DashboardCard = {
      ...template,
      id: `${template.id}_${Date.now()}`,
      x: Math.random() * 200,
      y: Math.random() * 200,
      width: 300,
      height: 200,
      minimized: false,
    };
    setCards([...cards, newCard]);
  };

  // Delete card
  const deleteCard = (cardId: string): void => {
    setCards(cards.filter((card) => card.id !== cardId));
  };

  // Toggle minimize/maximize
  const toggleMinimize = (cardId: string): void => {
    setCards(
      cards.map((card) =>
        card.id === cardId
          ? {
              ...card,
              minimized: !card.minimized,
              height: card.minimized ? 200 : 60,
            }
          : card
      )
    );
  };

  // Handle mouse down for dragging
  const handleMouseDown = (
    e: React.MouseEvent,
    cardId: string,
    action: 'drag' | 'resize' = 'drag'
  ): void => {
    e.preventDefault();
    const card = cards.find((c) => c.id === cardId);
    if (!card || !dashboardRef.current) return;

    const rect = dashboardRef.current.getBoundingClientRect();
    const startX = e.clientX - rect.left;
    const startY = e.clientY - rect.top;

    setDragState({
      isDragging: action === 'drag',
      isResizing: action === 'resize',
      draggedCard: cardId,
      resizedCard: action === 'resize' ? cardId : null,
      startX,
      startY,
      startWidth: card.width,
      startHeight: card.height,
      offsetX: action === 'drag' ? startX - card.x : 0,
      offsetY: action === 'drag' ? startY - card.y : 0,
    });
  };

  // Handle mouse move
  const handleMouseMove = (e: React.MouseEvent): void => {
    if (!dragState.isDragging && !dragState.isResizing) return;
    if (!dashboardRef.current) return;

    const rect = dashboardRef.current.getBoundingClientRect();
    const currentX = e.clientX - rect.left;
    const currentY = e.clientY - rect.top;

    setCards(
      cards.map((card) => {
        if (card.id === dragState.draggedCard) {
          if (
            dragState.isDragging &&
            dragState.offsetX !== undefined &&
            dragState.offsetY !== undefined
          ) {
            return {
              ...card,
              x: Math.max(0, currentX - dragState.offsetX),
              y: Math.max(0, currentY - dragState.offsetY),
            };
          } else if (dragState.isResizing) {
            const newWidth = Math.max(
              200,
              dragState.startWidth + (currentX - dragState.startX)
            );
            const newHeight = Math.max(
              150,
              dragState.startHeight + (currentY - dragState.startY)
            );
            return { ...card, width: newWidth, height: newHeight };
          }
        }
        return card;
      })
    );
  };

  // Handle mouse up
  const handleMouseUp = (): void => {
    setDragState({
      isDragging: false,
      isResizing: false,
      draggedCard: null,
      resizedCard: null,
      startX: 0,
      startY: 0,
      startWidth: 0,
      startHeight: 0,
    });
  };

  // Type guard functions
  const isMetricContent = (content: CardContent): content is MetricContent => {
    return (
      typeof content === 'object' && content !== null && 'value' in content
    );
  };

  const isOrderList = (content: CardContent): content is OrderItem[] => {
    return Array.isArray(content);
  };

  const isChartContent = (content: CardContent): content is ChartContent => {
    return (
      typeof content === 'object' && content !== null && 'visitors' in content
    );
  };

  // Render card content based on type
  const renderCardContent = (card: DashboardCard): React.ReactNode => {
    if (card.minimized) return null;

    switch (card.type) {
      case 'metric':
        if (isMetricContent(card.content)) {
          return (
            <div className="p-4">
              <div className="flex items-center justify-between mb-2">
                <card.icon className="w-8 h-8 text-blue-500" />
                <span className="text-sm text-green-500">
                  {card.content.change}
                </span>
              </div>
              <div className="text-2xl font-bold text-gray-900">
                {card.content.value}
              </div>
              <div className="text-sm text-gray-500">{card.content.period}</div>
            </div>
          );
        }
        break;
      case 'list':
        if (isOrderList(card.content)) {
          return (
            <div className="p-4">
              <div className="space-y-2">
                {card.content.slice(0, 3).map((item, index) => (
                  <div
                    key={item.id || index}
                    className="flex justify-between items-center p-2 bg-gray-50 rounded"
                  >
                    <div>
                      <div className="font-medium text-sm">{item.customer}</div>
                      <div className="text-xs text-gray-500">{item.status}</div>
                    </div>
                    <div className="font-bold text-sm">{item.amount}</div>
                  </div>
                ))}
              </div>
            </div>
          );
        }
        break;
      case 'chart':
        if (isChartContent(card.content)) {
          return (
            <div className="p-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-sm text-gray-500">Visitors</div>
                  <div className="text-xl font-bold">
                    {card.content.visitors}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-500">Page Views</div>
                  <div className="text-xl font-bold">
                    {card.content.pageViews}
                  </div>
                </div>
                <div className="col-span-2">
                  <div className="text-sm text-gray-500">Bounce Rate</div>
                  <div className="text-xl font-bold text-green-500">
                    {card.content.bounceRate}
                  </div>
                </div>
              </div>
            </div>
          );
        }
        break;
      default:
        return <div className="p-4">No content available</div>;
    }
    return <div className="p-4">No content available</div>;
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
              <div className="text-sm text-gray-500">
                Last saved: {lastSaved}
              </div>
            </div>
            <div className="flex items-center space-x-2">
              {/* Config Controls */}
              <button
                onClick={saveConfig}
                className="flex items-center space-x-2 px-3 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 transition-colors"
                title="Save current layout"
              >
                <Save className="w-4 h-4" />
                <span className="text-sm">Save</span>
              </button>
              <button
                onClick={resetConfig}
                className="flex items-center space-x-2 px-3 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 transition-colors"
                title="Reset to default layout"
              >
                <RefreshCw className="w-4 h-4" />
                <span className="text-sm">Reset</span>
              </button>

              {/* Separator */}
              <div className="w-px h-8 bg-gray-300 mx-2"></div>

              {/* Add Card Buttons */}
              {cardTemplates.map((template) => (
                <button
                  key={template.id}
                  onClick={() => addCard(template)}
                  className="flex items-center space-x-2 px-3 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span className="text-sm">{template.title}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Dashboard Container */}
      <div
        ref={dashboardRef}
        className="relative w-full h-screen overflow-hidden p-4"
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        {cards.map((card) => (
          <div
            key={card.id}
            className={`absolute bg-white rounded-lg shadow-lg border transition-shadow duration-200 ${
              dragState.draggedCard === card.id
                ? 'shadow-2xl z-50'
                : 'hover:shadow-xl'
            }`}
            style={{
              left: card.x,
              top: card.y,
              width: card.width,
              height: card.minimized ? 60 : card.height,
              cursor:
                dragState.isDragging && dragState.draggedCard === card.id
                  ? 'grabbing'
                  : 'grab',
            }}
          >
            {/* Card Header */}
            <div
              className="flex items-center justify-between p-3 border-b cursor-grab active:cursor-grabbing"
              onMouseDown={(e) => handleMouseDown(e, card.id, 'drag')}
            >
              <div className="flex items-center space-x-2">
                <card.icon className="w-5 h-5 text-gray-600" />
                <h3 className="font-medium text-gray-900 text-sm">
                  {card.title}
                </h3>
              </div>
              <div className="flex items-center space-x-1">
                <button
                  onClick={() => toggleMinimize(card.id)}
                  className="p-1 rounded hover:bg-gray-100"
                  title={card.minimized ? 'Expand' : 'Minimize'}
                >
                  {card.minimized ? (
                    <Maximize2 className="w-4 h-4" />
                  ) : (
                    <Minimize2 className="w-4 h-4" />
                  )}
                </button>
                <button
                  onClick={() => deleteCard(card.id)}
                  className="p-1 rounded hover:bg-gray-100 text-red-500"
                  title="Delete"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Card Content */}
            {renderCardContent(card)}

            {/* Resize Handle */}
            {!card.minimized && (
              <div
                className="absolute bottom-0 right-0 w-4 h-4 cursor-se-resize"
                onMouseDown={(e) => handleMouseDown(e, card.id, 'resize')}
              >
                <div className="absolute bottom-1 right-1 w-2 h-2 border-r-2 border-b-2 border-gray-400"></div>
              </div>
            )}
          </div>
        ))}

        {/* Empty State */}
        {cards.length === 0 && (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <Package className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No cards yet
              </h3>
              <p className="text-gray-500 mb-4">
                Add some cards to get started with your dashboard
              </p>
              <button
                onClick={resetConfig}
                className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
              >
                Load Default Layout
              </button>
            </div>
          </div>
        )}

        {/* Storage Info Banner */}
        <div className="absolute top-4 right-4 bg-blue-50 border border-blue-200 rounded-lg p-3 max-w-xs">
          <div className="text-xs text-blue-800">
            <strong>TypeScript + Storage:</strong> Configuration saved in memory
            during this session. In a real environment, this would use
            localStorage for persistence.
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
