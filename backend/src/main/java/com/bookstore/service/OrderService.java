package com.bookstore.service;

import com.bookstore.dto.OrderRequest;
import com.bookstore.dto.OrderResponse;
import com.bookstore.entity.Book;
import com.bookstore.entity.Order;
import com.bookstore.entity.User;
import com.bookstore.exception.BookNotFoundException;
import com.bookstore.exception.InsufficientStockException;
import com.bookstore.repository.BookRepository;
import com.bookstore.repository.OrderRepository;
import com.bookstore.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final BookRepository bookRepository;
    private final UserRepository userRepository;

    public OrderService(OrderRepository orderRepository, BookRepository bookRepository,
                        UserRepository userRepository) {
        this.orderRepository = orderRepository;
        this.bookRepository = bookRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public OrderResponse placeOrder(String username, OrderRequest request) {
        Book book = bookRepository.findById(request.getBookId())
                .orElseThrow(() -> new BookNotFoundException("Book not found with id: " + request.getBookId()));

        if (book.getStock() < request.getQuantity()) {
            throw new InsufficientStockException(
                    "Only " + book.getStock() + " copies available, requested " + request.getQuantity());
        }

        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found: " + username));

        book.setStock(book.getStock() - request.getQuantity());
        bookRepository.save(book);

        Order order = new Order();
        order.setUser(user);
        order.setBook(book);
        order.setQuantity(request.getQuantity());
        order.setUnitPrice(book.getPrice());
        order.setTotalPrice(book.getPrice().multiply(BigDecimal.valueOf(request.getQuantity())));
        order.setOrderedAt(LocalDateTime.now());

        return OrderResponse.from(orderRepository.save(order));
    }

    public List<OrderResponse> getMyOrders(String username) {
        return orderRepository.findByUser_UsernameOrderByOrderedAtDesc(username)
                .stream().map(OrderResponse::from).collect(Collectors.toList());
    }

    public List<OrderResponse> getAllOrders() {
        return orderRepository.findAllByOrderByOrderedAtDesc()
                .stream().map(OrderResponse::from).collect(Collectors.toList());
    }
}
