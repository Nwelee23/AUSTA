import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToOne,
} from 'typeorm';
import { UserEntity } from '../../users/entities/user.entity';
import { CraftsmanEntity } from '../../craftsmen/entities/craftsman.entity';
import { ReviewEntity } from '../../reviews/entities/review.entity';

export enum BookingStatus {
  PENDING = 'pending',
  ACCEPTED = 'accepted',
  REJECTED = 'rejected',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export enum PaymentMethod {
  CASH = 'cash',
  ONLINE = 'online',
}

@Entity('bookings')
export class BookingEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => UserEntity, { eager: true })
  @JoinColumn()
  client: UserEntity;

  @Column()
  clientId: string;

  @ManyToOne(() => CraftsmanEntity, (craftsman) => craftsman.bookings, {
    eager: true,
  })
  @JoinColumn()
  craftsman: CraftsmanEntity;

  @Column()
  craftsmanId: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ length: 100 })
  district: string;

  @Column({ type: 'text', nullable: true })
  address: string;

  @Column({ type: 'text', nullable: true })
  nearestLandmark: string;

  @Column({ nullable: true })
  preferredTime: Date;

  @Column({
    type: 'enum',
    enum: BookingStatus,
    default: BookingStatus.PENDING,
  })
  status: BookingStatus;

  @Column({
    type: 'enum',
    enum: PaymentMethod,
    default: PaymentMethod.CASH,
  })
  paymentMethod: PaymentMethod;

  @Column({ default: false })
  isUrgent: boolean;

  @Column({ type: 'text', nullable: true })
  rejectionReason: string;

  @OneToOne(() => ReviewEntity, (review) => review.booking, { nullable: true })
  review: ReviewEntity;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
