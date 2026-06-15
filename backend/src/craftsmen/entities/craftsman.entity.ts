import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
  JoinColumn,
  ManyToOne,
  OneToMany,
} from 'typeorm';
import { UserEntity } from '../../users/entities/user.entity';
import { CategoryEntity } from '../../categories/entities/category.entity';
import { BookingEntity } from '../../bookings/entities/booking.entity';
import { ReviewEntity } from '../../reviews/entities/review.entity';

@Entity('craftsmen')
export class CraftsmanEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @OneToOne(() => UserEntity, (user) => user.craftsman)
  @JoinColumn()
  user: UserEntity;

  @Column()
  userId: string;

  @ManyToOne(() => CategoryEntity, (category) => category.craftsmen)
  category: CategoryEntity;

  @Column()
  categoryId: string;

  @Column({ type: 'text', nullable: true })
  bio: string;

  @Column({ length: 100 })
  district: string;

  @Column({ length: 100, nullable: true })
  priceRange: string;

  @Column({ length: 100, nullable: true })
  customSpecialty: string;

  @Column({ nullable: true })
  idCardUrl: string;

  @Column({ type: 'text', nullable: true })
  idCardOcrText: string;

  @Column({ type: 'boolean', nullable: true })
  idCardNameMatch: boolean | null;

  @Column({ type: 'simple-array', nullable: true })
  portfolioUrls: string[];

  @Column({ default: false })
  isApproved: boolean;

  @Column({ length: 15, nullable: true })
  whatsapp: string;

  @Column({ type: 'float', nullable: true })
  latitude: number;

  @Column({ type: 'float', nullable: true })
  longitude: number;

  @Column({ type: 'decimal', precision: 3, scale: 2, default: 0 })
  ratingAvg: number;

  @Column({ default: 0 })
  ratingCount: number;

  @Column({ default: true })
  isAvailable: boolean;

  @OneToMany(() => BookingEntity, (booking) => booking.craftsman)
  bookings: BookingEntity[];

  @OneToMany(() => ReviewEntity, (review) => review.craftsman)
  reviews: ReviewEntity[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
