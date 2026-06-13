import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToOne,
} from 'typeorm';
import { UserEntity } from '../../users/entities/user.entity';
import { CraftsmanEntity } from '../../craftsmen/entities/craftsman.entity';
import { BookingEntity } from '../../bookings/entities/booking.entity';

@Entity('reviews')
export class ReviewEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @OneToOne(() => BookingEntity, (booking) => booking.review)
  @JoinColumn()
  booking: BookingEntity;

  @Column()
  bookingId: string;

  @ManyToOne(() => UserEntity)
  @JoinColumn()
  client: UserEntity;

  @Column()
  clientId: string;

  @ManyToOne(() => CraftsmanEntity, (craftsman) => craftsman.reviews)
  @JoinColumn()
  craftsman: CraftsmanEntity;

  @Column()
  craftsmanId: string;

  @Column({ type: 'int' })
  rating: number; // 1–5

  @Column({ type: 'text', nullable: true })
  comment: string;

  @CreateDateColumn()
  createdAt: Date;
}
