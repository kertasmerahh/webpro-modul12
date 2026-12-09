import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateOrderDto } from './dto/create-order.dto.js';
import { UpdateOrderDto } from './dto/update-order.dto.js';

@Injectable()
export class OrdersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createOrderDto: CreateOrderDto) {
    const trimmedCustomer = createOrderDto.customerName.trim();
    const trimmedMenu = createOrderDto.menuName.trim();

    const duplicatePending = await this.prisma.order.findFirst({
      where: {
        customerName: { equals: trimmedCustomer, mode: 'insensitive' },
        menuName: { equals: trimmedMenu, mode: 'insensitive' },
        status: 'pending',
      },
    });

    if (duplicatePending) {
      throw new ConflictException(
        `Pelanggan "${trimmedCustomer}" sudah memiliki pesanan "${trimmedMenu}" dengan status pending`,
      );
    }

    return this.prisma.order.create({
      data: {
        customerName: trimmedCustomer,
        menuName: trimmedMenu,
        quantity: createOrderDto.quantity,
        totalPrice: createOrderDto.totalPrice,
        isTakeaway: createOrderDto.isTakeaway ?? false,
        status: createOrderDto.status ?? 'pending',
        orderDate: createOrderDto.orderDate
          ? new Date(createOrderDto.orderDate)
          : new Date(),
        tableNumber: createOrderDto.tableNumber,
        itemsSummary: createOrderDto.itemsSummary ?? [],
        spiceLevel: createOrderDto.spiceLevel,
        kitchenNote: createOrderDto.kitchenNote,
        paymentMethod: createOrderDto.paymentMethod,
      },
    });
  }

  findAll() {
    return this.prisma.order.findMany({
      orderBy: { id: 'desc' },
    });
  }

  async findOne(id: number) {
    const order = await this.prisma.order.findUnique({
      where: { id },
    });

    if (!order) {
      throw new NotFoundException(`Order dengan id ${id} tidak ditemukan`);
    }

    return order;
  }

  async update(id: number, updateOrderDto: UpdateOrderDto) {
    await this.findOne(id);

    return this.prisma.order.update({
      where: { id },
      data: {
        ...(updateOrderDto.customerName !== undefined && {
          customerName: updateOrderDto.customerName.trim(),
        }),
        ...(updateOrderDto.menuName !== undefined && {
          menuName: updateOrderDto.menuName.trim(),
        }),
        ...(updateOrderDto.quantity !== undefined && {
          quantity: updateOrderDto.quantity,
        }),
        ...(updateOrderDto.totalPrice !== undefined && {
          totalPrice: updateOrderDto.totalPrice,
        }),
        ...(updateOrderDto.isTakeaway !== undefined && {
          isTakeaway: updateOrderDto.isTakeaway,
        }),
        ...(updateOrderDto.status !== undefined && {
          status: updateOrderDto.status,
        }),
        ...(updateOrderDto.orderDate !== undefined && {
          orderDate: new Date(updateOrderDto.orderDate),
        }),
        ...(updateOrderDto.tableNumber !== undefined && {
          tableNumber: updateOrderDto.tableNumber,
        }),
        ...(updateOrderDto.itemsSummary !== undefined && {
          itemsSummary: updateOrderDto.itemsSummary,
        }),
        ...(updateOrderDto.spiceLevel !== undefined && {
          spiceLevel: updateOrderDto.spiceLevel,
        }),
        ...(updateOrderDto.kitchenNote !== undefined && {
          kitchenNote: updateOrderDto.kitchenNote,
        }),
        ...(updateOrderDto.paymentMethod !== undefined && {
          paymentMethod: updateOrderDto.paymentMethod,
        }),
      },
    });
  }

  async remove(id: number) {
    const existing = await this.findOne(id);

    await this.prisma.order.delete({
      where: { id },
    });

    return {
      message: `Order #${id} berhasil dihapus`,
      deleted: existing,
    };
  }
}
