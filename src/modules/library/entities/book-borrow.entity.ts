import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from './user.entity';
import { Book } from './book.entity';

@Entity('book_borrows')
export class BookBorrow {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'timestamp' })
  borrowDate: Date;

  @Column({ type: 'timestamp', nullable: true })
  dueDate: Date;

  @Column({ type: 'timestamp', nullable: true })
  returnDate: Date;

  @Column({ type: 'varchar', enum: ['ACTIVE', 'RETURNED', 'OVERDUE'], default: 'ACTIVE' })
  status: 'ACTIVE' | 'RETURNED' | 'OVERDUE';

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => User, (user) => user.borrowedBooks, { eager: true })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column()
  userId: string;

  @ManyToOne(() => Book, (book) => book.borrowRecords, { eager: true })
  @JoinColumn({ name: 'bookId' })
  book: Book;

  @Column()
  bookId: string;
}
