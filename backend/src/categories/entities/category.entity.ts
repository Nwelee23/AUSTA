import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { CraftsmanEntity } from '../../craftsmen/entities/craftsman.entity';

@Entity('categories')
export class CategoryEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 100 })
  nameAr: string;

  @Column({ length: 50, nullable: true })
  icon: string;

  @Column({ default: true })
  isActive: boolean;

  @Column({ default: 0 })
  sortOrder: number;

  @Column({ type: 'simple-array', nullable: true })
  synonyms: string[];

  @Column({ length: 100, nullable: true })
  priceGuide: string;

  @OneToMany(() => CraftsmanEntity, (craftsman) => craftsman.category)
  craftsmen: CraftsmanEntity[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
