import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { Author } from './author.entity';
import { BookCategory } from './book-category.entity';
import { BookBorrow } from './book-borrow.entity';

@Entity('books')
export class Book {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column()
  isbn: string;

  @Column({ type: 'int', default: 0 })
  totalCopies: number;

  @Column({ type: 'int', default: 0 })
  availableCopies: number;

  @Column({ nullable: true })
  publicationYear: number;

  @Column({ nullable: true })
  publisher: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => Author, (author) => author.books, { eager: true })
  @JoinColumn({ name: 'authorId' })
  author: Author;

  @Column()
  authorId: string;

  @ManyToOne(() => BookCategory, (category) => category.books, { eager: true })
  @JoinColumn({ name: 'categoryId' })
  category: BookCategory;

  @Column()
  categoryId: string;

  @OneToMany(() => BookBorrow, (borrow) => borrow.book)
  borrowRecords: BookBorrow[];
}
