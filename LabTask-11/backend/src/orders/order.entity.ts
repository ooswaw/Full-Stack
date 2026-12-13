import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('orders')
export class Order {
  @PrimaryGeneratedColumn() id!: number;
  @Column({ unique: true }) reference!: string;
  @Column() customerId!: number;
  @Column() customerName!: string;
  @Column() phone!: string;
  @Column('text') address!: string;
  @Column('jsonb') items!: Array<{ productId: number; name: string; price: number; quantity: number }>;
  @Column('float') total!: number;
  @Column({ default: false }) giftWrap!: boolean;
  @Column({ type: 'text', nullable: true }) giftNote!: string | null;
  @Column({ default: 'placed' }) status!: string;
  @CreateDateColumn() createdAt!: Date;
}
