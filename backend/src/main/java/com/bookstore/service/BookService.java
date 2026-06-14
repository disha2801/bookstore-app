package com.bookstore.service;

import com.bookstore.dto.BookRequest;
import com.bookstore.dto.BookResponse;
import com.bookstore.entity.Book;
import com.bookstore.exception.BookNotFoundException;
import com.bookstore.repository.BookRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

@Service
public class BookService {

    private final BookRepository bookRepository;

    public BookService(BookRepository bookRepository) {
        this.bookRepository = bookRepository;
    }

    private static final java.util.Set<String> SORT_FIELDS =
            java.util.Set.of("id", "title", "author", "price", "stock", "category");

    public Page<BookResponse> getBooks(int page, int size, String search, String category,
                                       String sortBy, String sortDir) {
        String safeSortBy = SORT_FIELDS.contains(sortBy) ? sortBy : "title";
        Sort sort = "desc".equalsIgnoreCase(sortDir)
                ? Sort.by(safeSortBy).descending()
                : Sort.by(safeSortBy).ascending();
        Pageable pageable = PageRequest.of(page, size, sort);

        if (StringUtils.hasText(search)) {
            return bookRepository
                    .findByTitleContainingIgnoreCaseOrAuthorContainingIgnoreCase(search, search, pageable)
                    .map(BookResponse::from);
        }
        if (StringUtils.hasText(category)) {
            return bookRepository.findByCategoryIgnoreCase(category, pageable)
                    .map(BookResponse::from);
        }
        return bookRepository.findAll(pageable).map(BookResponse::from);
    }

    public BookResponse getById(Long id) {
        return bookRepository.findById(id)
                .map(BookResponse::from)
                .orElseThrow(() -> new BookNotFoundException("Book not found with id: " + id));
    }

    public BookResponse create(BookRequest request) {
        Book book = buildBook(request, new Book());
        return BookResponse.from(bookRepository.save(book));
    }

    public BookResponse update(Long id, BookRequest request) {
        Book existing = bookRepository.findById(id)
                .orElseThrow(() -> new BookNotFoundException("Book not found with id: " + id));

        buildBook(request, existing);
        return BookResponse.from(bookRepository.save(existing));
    }

    public void delete(Long id) {
        if (!bookRepository.existsById(id)) {
            throw new BookNotFoundException("Book not found with id: " + id);
        }
        bookRepository.deleteById(id);
    }

    private Book buildBook(BookRequest req, Book book) {
        book.setTitle(req.getTitle());
        book.setAuthor(req.getAuthor());
        book.setCategory(req.getCategory());
        book.setPrice(req.getPrice());
        book.setStock(req.getStock());
        return book;
    }
}
