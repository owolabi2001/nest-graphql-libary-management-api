import { NestFactory } from '@nestjs/core';
import { getDataSourceToken } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { AppModule } from '../../app.module';
import { Author } from '../../modules/library/entities/author.entity';
import { BookCategory } from '../../modules/library/entities/book-category.entity';
import { Book } from '../../modules/library/entities/book.entity';

async function seed() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const dataSource = app.get<DataSource>(getDataSourceToken());

  const authorRepository = dataSource.getRepository(Author);
  const categoryRepository = dataSource.getRepository(BookCategory);
  const bookRepository = dataSource.getRepository(Book);

  try {
    console.log('🌱 Starting seed process...');

    // Create Authors
    const authors = await authorRepository.save([
      {
        firstName: 'George',
        lastName: 'Orwell',
        biography: 'English writer and journalist known for dystopian novels',
        nationality: 'British',
        dateOfBirth: new Date('1903-06-25'),
      },
      {
        firstName: 'J.K.',
        lastName: 'Rowling',
        biography: 'British author, best known for the Harry Potter series',
        nationality: 'British',
        dateOfBirth: new Date('1965-07-31'),
      },
      {
        firstName: 'Isaac',
        lastName: 'Asimov',
        biography: 'American science fiction writer and biochemist',
        nationality: 'American',
        dateOfBirth: new Date('1920-01-02'),
      },
      {
        firstName: 'J.R.R.',
        lastName: 'Tolkien',
        biography: 'English writer and university professor',
        nationality: 'British',
        dateOfBirth: new Date('1892-01-03'),
      },
    ]);

    console.log(`✅ Created ${authors.length} authors`);

    // Create Book Categories
    const categories = await categoryRepository.save([
      {
        name: 'Science Fiction',
        description: 'Books set in futuristic worlds and space',
      },
      {
        name: 'Fantasy',
        description: 'Books with magical elements and fantasy worlds',
      },
      {
        name: 'Dystopian',
        description: 'Books depicting dark future societies',
      },
      {
        name: 'Young Adult',
        description: 'Books targeted at young readers',
      },
    ]);

    console.log(`✅ Created ${categories.length} categories`);

    // Create Books
    const books = await bookRepository.save([
      {
        title: '1984',
        description: 'A dark dystopian novel about totalitarianism',
        isbn: '978-0451524935',
        totalCopies: 5,
        availableCopies: 5,
        publicationYear: 1949,
        publisher: 'Secker & Warburg',
        author: authors[0],
        category: categories[2],
      },
      {
        title: 'Animal Farm',
        description: 'Allegorical novella reflecting Russian Revolution',
        isbn: '978-0451526342',
        totalCopies: 3,
        availableCopies: 3,
        publicationYear: 1945,
        publisher: 'Secker & Warburg',
        author: authors[0],
        category: categories[2],
      },
      {
        title: 'Harry Potter and the Philosopher\'s Stone',
        description: 'The first book in the Harry Potter series',
        isbn: '978-0747532699',
        totalCopies: 10,
        availableCopies: 10,
        publicationYear: 1997,
        publisher: 'Bloomsbury Publishing',
        author: authors[1],
        category: categories[3],
      },
      {
        title: 'Harry Potter and the Chamber of Secrets',
        description: 'The second book in the Harry Potter series',
        isbn: '978-0747538494',
        totalCopies: 10,
        availableCopies: 10,
        publicationYear: 1998,
        publisher: 'Bloomsbury Publishing',
        author: authors[1],
        category: categories[3],
      },
      {
        title: 'Foundation',
        description: 'A science fiction novel about the fall of civilizations',
        isbn: '978-0553293357',
        totalCopies: 4,
        availableCopies: 4,
        publicationYear: 1951,
        publisher: 'Gnome Press',
        author: authors[2],
        category: categories[0],
      },
      {
        title: 'I, Robot',
        description: 'Collection of short stories about robots',
        isbn: '978-0553382563',
        totalCopies: 6,
        availableCopies: 6,
        publicationYear: 1950,
        publisher: 'Gnome Press',
        author: authors[2],
        category: categories[0],
      },
      {
        title: 'The Fellowship of the Ring',
        description: 'First part of The Lord of the Rings trilogy',
        isbn: '978-0544003415',
        totalCopies: 7,
        availableCopies: 7,
        publicationYear: 1954,
        publisher: 'Allen & Unwin',
        author: authors[3],
        category: categories[1],
      },
      {
        title: 'The Two Towers',
        description: 'Second part of The Lord of the Rings trilogy',
        isbn: '978-0544003422',
        totalCopies: 7,
        availableCopies: 7,
        publicationYear: 1954,
        publisher: 'Allen & Unwin',
        author: authors[3],
        category: categories[1],
      },
    ]);

    console.log(`✅ Created ${books.length} books`);
    console.log('🌱 Seed process completed successfully!');
  } catch (error) {
    console.error('❌ Error seeding database:', error);
  } finally {
    await app.close();
  }
}

seed();
