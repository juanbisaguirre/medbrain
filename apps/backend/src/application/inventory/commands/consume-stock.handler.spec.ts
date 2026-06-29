import { Test, TestingModule } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import { BadRequestException } from '@nestjs/common';
import { ConsumeStockHandler } from './consume-stock.handler';
import { ConsumeStockCommand } from './consume-stock.command';
import { BatchEntity, StockMovementEntity } from '../../../infrastructure/database/entities/inventory.entity';

describe('ConsumeStockHandler (FEFO)', () => {
  let handler: ConsumeStockHandler;
  let dataSource: jest.Mocked<DataSource>;
  let mockEntityManager: any;
  let mockQueryBuilder: any;

  beforeEach(async () => {
    mockQueryBuilder = {
      where: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      orderBy: jest.fn().mockReturnThis(),
      setLock: jest.fn().mockReturnThis(),
      getMany: jest.fn(),
    };

    mockEntityManager = {
      createQueryBuilder: jest.fn().mockReturnValue(mockQueryBuilder),
      save: jest.fn(),
      create: jest.fn().mockImplementation((entityClass, props) => props),
    };

    dataSource = {
      transaction: jest.fn().mockImplementation(async (cb) => {
        await cb(mockEntityManager);
      }),
    } as any;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ConsumeStockHandler,
        {
          provide: DataSource,
          useValue: dataSource,
        },
      ],
    }).compile();

    handler = module.get<ConsumeStockHandler>(ConsumeStockHandler);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should throw BadRequestException if quantity is <= 0', async () => {
    const command = new ConsumeStockCommand('tenant-1', 'item-1', 'warehouse-1', 0, 'user-1');
    await expect(handler.execute(command)).rejects.toThrow(BadRequestException);
    await expect(handler.execute(command)).rejects.toThrow('Quantity must be greater than zero');
  });

  it('should throw BadRequestException if total available stock is less than requested quantity', async () => {
    const command = new ConsumeStockCommand('tenant-1', 'item-1', 'warehouse-1', 100, 'user-1');
    
    // Mock batches returning only 50 in total
    mockQueryBuilder.getMany.mockResolvedValue([
      { id: 'batch-1', currentQuantity: 50, expirationDate: new Date('2024-01-01') },
    ]);

    await expect(handler.execute(command)).rejects.toThrow(BadRequestException);
    await expect(handler.execute(command)).rejects.toThrow('Insufficient stock. Available: 50, Requested: 100');
  });

  it('should deduct stock from the earliest expiring batch first (FEFO)', async () => {
    const command = new ConsumeStockCommand('tenant-1', 'item-1', 'warehouse-1', 120, 'user-1', 'DOC-123');
    
    const batch1 = { id: 'batch-old', currentQuantity: 50, expirationDate: new Date('2023-12-01') };
    const batch2 = { id: 'batch-new', currentQuantity: 100, expirationDate: new Date('2024-01-01') };
    const batch3 = { id: 'batch-newest', currentQuantity: 50, expirationDate: new Date('2024-02-01') };

    // Note: The handler sorts via the query builder in reality, but since we are mocking getMany,
    // we simulate the DB returning them correctly sorted by expirationDate ASC.
    mockQueryBuilder.getMany.mockResolvedValue([batch1, batch2, batch3]);

    await handler.execute(command);

    // Verify batch1 was fully consumed
    expect(batch1.currentQuantity).toBe(0);
    // Verify batch2 was partially consumed (120 - 50 = 70. So 100 - 70 = 30)
    expect(batch2.currentQuantity).toBe(30);
    // Verify batch3 was untouched
    expect(batch3.currentQuantity).toBe(50);

    // Verify manager.save was called exactly for the two modified batches
    // and two StockMovementEntities
    expect(mockEntityManager.save).toHaveBeenCalledTimes(4); // 2 batches + 2 movements

    // Verify the movements created
    expect(mockEntityManager.create).toHaveBeenCalledWith(StockMovementEntity, expect.objectContaining({
      batchId: 'batch-old',
      movementType: 'OUT',
      quantity: 50,
      performedById: 'user-1',
      referenceDocument: 'DOC-123'
    }));

    expect(mockEntityManager.create).toHaveBeenCalledWith(StockMovementEntity, expect.objectContaining({
      batchId: 'batch-new',
      movementType: 'OUT',
      quantity: 70,
      performedById: 'user-1',
      referenceDocument: 'DOC-123'
    }));
  });

  it('should consume correctly if requested quantity exactly matches one batch', async () => {
    const command = new ConsumeStockCommand('tenant-1', 'item-1', 'warehouse-1', 50, 'user-1');
    
    const batch1 = { id: 'batch-1', currentQuantity: 50, expirationDate: new Date('2023-12-01') };
    const batch2 = { id: 'batch-2', currentQuantity: 100, expirationDate: new Date('2024-01-01') };

    mockQueryBuilder.getMany.mockResolvedValue([batch1, batch2]);

    await handler.execute(command);

    expect(batch1.currentQuantity).toBe(0);
    expect(batch2.currentQuantity).toBe(100);

    // 1 batch modified + 1 movement
    expect(mockEntityManager.save).toHaveBeenCalledTimes(2);
    expect(mockEntityManager.create).toHaveBeenCalledWith(StockMovementEntity, expect.objectContaining({
      batchId: 'batch-1',
      quantity: 50
    }));
  });
});
