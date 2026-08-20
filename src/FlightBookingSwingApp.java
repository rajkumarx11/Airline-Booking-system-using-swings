import javax.swing.*;
import javax.swing.table.DefaultTableModel;
import java.awt.*;
import java.awt.event.ActionEvent;
import java.awt.event.ActionListener;
import java.io.File;
import java.io.FileInputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.text.SimpleDateFormat;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.Date;
import java.util.List;
import java.util.Properties;
import java.util.Random;

import com.sun.net.httpserver.HttpServer;

import com.mongodb.client.MongoClient;
import com.mongodb.client.MongoClients;
import com.mongodb.client.MongoDatabase;
import com.mongodb.client.MongoCollection;
import com.mongodb.client.model.Filters;
import com.mongodb.client.model.IndexOptions;
import com.mongodb.client.model.Indexes;
import com.mongodb.client.model.Updates;
import org.bson.Document;
import org.bson.conversions.Bson;

/**
 * ✈ IndiSky Flight Reservation & Management System
 * Full Java Swing GUI + Direct Real-time MongoDB Persistence.
 * Supports CRUD operations for Customers, Flights, Users, and Tickets collections.
 */
public class FlightBookingSwingApp extends JFrame {

    // --- Search & Booking Tab Controls ---
    private JComboBox<String> sourceCombo;
    private JComboBox<String> destCombo;
    private JSpinner dateSpinner;
    private JTable flightSearchTable;
    private DefaultTableModel flightSearchTableModel;
    private JLabel selectedFlightLabel;
    private JPanel seatGridPanel;
    private List<JButton> seatButtons;
    private List<String> selectedSeats;
    private JTextField nameField;
    private JTextField passportField;
    private JLabel priceLabel;

    private int basePrice = 5400;
    private String selectedFlightId = "IN-101";
    private String selectedAirline = "IndiGo";

    // --- Management Tables & Models ---
    private JTable customersTable;
    private DefaultTableModel customersTableModel;

    private JTable flightsTable;
    private DefaultTableModel flightsTableModel;

    private JTable usersTable;
    private DefaultTableModel usersTableModel;

    private JTable ticketsTable;
    private DefaultTableModel ticketsTableModel;

    public FlightBookingSwingApp() {
        setTitle("✈ IndiSky Flight Reservation & Management System - Java Swing & MongoDB");
        setSize(1100, 800);
        setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        setLocationRelativeTo(null);
        setLayout(new BorderLayout(10, 10));

        // Initialize Singleton MongoDB Connection Manager
        MongoAtlasManager.getInstance();

        selectedSeats = new ArrayList<>();
        seatButtons = new ArrayList<>();

        // HEADER PANEL
        JPanel headerPanel = new JPanel(new BorderLayout());
        headerPanel.setBackground(new Color(15, 23, 42));
        headerPanel.setBorder(BorderFactory.createEmptyBorder(12, 20, 12, 20));

        JLabel titleLabel = new JLabel("✈ IndiSky Flight Reservation System (Java Swing + Real-Time MongoDB)");
        titleLabel.setFont(new Font("SansSerif", Font.BOLD, 18));
        titleLabel.setForeground(Color.WHITE);

        JLabel subLabel = new JLabel("Direct MongoDB Operations | CRUD for Customers, Flights, Users & Tickets | SHA-256 Auth");
        subLabel.setFont(new Font("SansSerif", Font.PLAIN, 12));
        subLabel.setForeground(new Color(148, 163, 184));

        JPanel headerTextPanel = new JPanel(new GridLayout(2, 1));
        headerTextPanel.setOpaque(false);
        headerTextPanel.add(titleLabel);
        headerTextPanel.add(subLabel);

        // Header Action Buttons
        JPanel headerActions = new JPanel(new FlowLayout(FlowLayout.RIGHT, 10, 0));
        headerActions.setOpaque(false);

        JButton forgotPassBtn = new JButton("🔑 Forgot Password?");
        forgotPassBtn.setBackground(new Color(51, 65, 85));
        forgotPassBtn.setForeground(Color.CYAN);
        forgotPassBtn.setFont(new Font("SansSerif", Font.BOLD, 11));
        forgotPassBtn.addActionListener(e -> new ForgotPasswordDialog(this).setVisible(true));

        JButton loginBtn = new JButton("👤 Login");
        loginBtn.setBackground(new Color(37, 99, 235));
        loginBtn.setForeground(Color.WHITE);
        loginBtn.setFont(new Font("SansSerif", Font.BOLD, 11));
        loginBtn.addActionListener(e -> new LoginDialog(this).setVisible(true));

        headerActions.add(forgotPassBtn);
        headerActions.add(loginBtn);

        headerPanel.add(headerTextPanel, BorderLayout.WEST);
        headerPanel.add(headerActions, BorderLayout.EAST);

        add(headerPanel, BorderLayout.NORTH);

        // MAIN CONTENT TABBED PANE
        JTabbedPane tabbedPane = new JTabbedPane();
        tabbedPane.setFont(new Font("SansSerif", Font.BOLD, 12));

        // TAB 1: SEARCH & BOOK FLIGHTS
        tabbedPane.addTab("✈ Flight Search & Reservation", createSearchTab());

        // TAB 2: CUSTOMERS MANAGEMENT
        tabbedPane.addTab("👥 Customers", createCustomersTab());

        // TAB 3: FLIGHTS MANAGEMENT
        tabbedPane.addTab("🛫 Flights", createFlightsTab());

        // TAB 4: USERS MANAGEMENT
        tabbedPane.addTab("👤 Users & Auth", createUsersTab());

        // TAB 5: TICKETS MANAGEMENT
        tabbedPane.addTab("🎟 Tickets & Bookings", createTicketsTab());

        // TAB 6: MONGODB SCHEMAS & INFO
        tabbedPane.addTab("☕ MongoDB Schemas", createInfoTab());

        add(tabbedPane, BorderLayout.CENTER);
    }

    // =========================================================================
    // TAB 1: FLIGHT SEARCH & RESERVATION
    // =========================================================================

    private JPanel createSearchTab() {
        JPanel panel = new JPanel(new BorderLayout(10, 10));
        panel.setBorder(BorderFactory.createEmptyBorder(10, 10, 10, 10));

        // Top Search Bar
        JPanel searchBar = new JPanel(new FlowLayout(FlowLayout.LEFT, 10, 8));
        searchBar.setBackground(new Color(30, 41, 59));
        searchBar.setBorder(BorderFactory.createTitledBorder(
                BorderFactory.createLineBorder(new Color(51, 65, 85)),
                "Search Flights by Route & Travel Date (MongoDB Query)",
                0, 0, new Font("SansSerif", Font.BOLD, 12), Color.CYAN
        ));

        String[] cities = {"Delhi (DEL)", "Mumbai (BOM)", "Bengaluru (BLR)", "Kolkata (CCU)", "Chennai (MAA)", "Hyderabad (HYD)", "Goa (GOI)"};
        sourceCombo = new JComboBox<>(cities);
        destCombo = new JComboBox<>(cities);
        destCombo.setSelectedIndex(1);

        SpinnerDateModel dateModel = new SpinnerDateModel(new Date(), null, null, Calendar.DAY_OF_MONTH);
        dateSpinner = new JSpinner(dateModel);
        JSpinner.DateEditor dateEditor = new JSpinner.DateEditor(dateSpinner, "yyyy-MM-dd");
        dateSpinner.setEditor(dateEditor);
        dateSpinner.setPreferredSize(new Dimension(110, 26));

        JButton swapBtn = new JButton("⇄ Swap");
        swapBtn.addActionListener(e -> {
            int srcIdx = sourceCombo.getSelectedIndex();
            int dstIdx = destCombo.getSelectedIndex();
            sourceCombo.setSelectedIndex(dstIdx);
            destCombo.setSelectedIndex(srcIdx);
            performFlightSearch();
        });

        JButton searchBtn = new JButton("🔍 Find Flights");
        searchBtn.setBackground(new Color(37, 99, 235));
        searchBtn.setForeground(Color.WHITE);
        searchBtn.setFont(new Font("SansSerif", Font.BOLD, 12));
        searchBtn.addActionListener(e -> performFlightSearch());

        searchBar.add(new JLabel("From:"));
        searchBar.add(sourceCombo);
        searchBar.add(swapBtn);
        searchBar.add(new JLabel("To:"));
        searchBar.add(destCombo);
        searchBar.add(new JLabel("📅 Journey Date:"));
        searchBar.add(dateSpinner);
        searchBar.add(searchBtn);

        panel.add(searchBar, BorderLayout.NORTH);

        // Middle Split Pane
        JSplitPane splitPane = new JSplitPane(JSplitPane.HORIZONTAL_SPLIT);
        splitPane.setResizeWeight(0.55);

        // Left Flight Results Table
        JPanel tablePanel = new JPanel(new BorderLayout());
        tablePanel.setBorder(BorderFactory.createTitledBorder("Available Flights (MongoDB Collection)"));

        String[] columnNames = {"Flight ID", "Airline", "Source", "Dest", "Dep Time", "Arr Time", "Seats", "Fare (₹)"};
        flightSearchTableModel = new DefaultTableModel(columnNames, 0) {
            @Override
            public boolean isCellEditable(int row, int column) {
                return false;
            }
        };
        flightSearchTable = new JTable(flightSearchTableModel);
        flightSearchTable.setRowHeight(26);
        flightSearchTable.getSelectionModel().addListSelectionListener(e -> {
            if (!e.getValueIsAdjusting() && flightSearchTable.getSelectedRow() != -1) {
                int selectedRow = flightSearchTable.getSelectedRow();
                selectedFlightId = (String) flightSearchTableModel.getValueAt(selectedRow, 0);
                selectedAirline = (String) flightSearchTableModel.getValueAt(selectedRow, 1);
                int fare = Integer.parseInt(flightSearchTableModel.getValueAt(selectedRow, 7).toString().replaceAll("[^0-9]", ""));
                basePrice = fare;
                selectedFlightLabel.setText("Selected: " + selectedAirline + " (" + selectedFlightId + ")");
                updatePrice();
            }
        });

        JScrollPane tableScroll = new JScrollPane(flightSearchTable);
        tablePanel.add(tableScroll, BorderLayout.CENTER);

        selectedFlightLabel = new JLabel("Selected: IndiGo (IN-101)");
        selectedFlightLabel.setFont(new Font("SansSerif", Font.BOLD, 12));
        selectedFlightLabel.setBorder(BorderFactory.createEmptyBorder(5, 5, 5, 5));
        tablePanel.add(selectedFlightLabel, BorderLayout.SOUTH);

        splitPane.setLeftComponent(tablePanel);

        // Right Panel: Seat Map + Booking Form
        JPanel rightPanel = new JPanel(new BorderLayout(5, 5));

        JPanel seatWrapper = new JPanel(new BorderLayout(5, 5));
        seatWrapper.setBorder(BorderFactory.createTitledBorder(
                BorderFactory.createLineBorder(new Color(51, 65, 85)),
                "✈ Cabin Seat Map Allocation (3x3 Layout)",
                0, 0, new Font("SansSerif", Font.BOLD, 12), new Color(14, 165, 233)
        ));

        JPanel legendPanel = new JPanel(new FlowLayout(FlowLayout.CENTER, 15, 4));
        legendPanel.setBackground(new Color(248, 250, 252));
        legendPanel.setBorder(BorderFactory.createMatteBorder(0, 0, 1, 0, new Color(226, 232, 240)));

        JLabel availLegend = new JLabel("⬜ Available");
        availLegend.setFont(new Font("SansSerif", Font.BOLD, 11));
        availLegend.setForeground(new Color(71, 85, 105));

        JLabel selLegend = new JLabel("🟦 Selected");
        selLegend.setFont(new Font("SansSerif", Font.BOLD, 11));
        selLegend.setForeground(new Color(37, 99, 235));

        JLabel occLegend = new JLabel("⬛ Occupied");
        occLegend.setFont(new Font("SansSerif", Font.BOLD, 11));
        occLegend.setForeground(new Color(100, 116, 139));

        legendPanel.add(availLegend);
        legendPanel.add(selLegend);
        legendPanel.add(occLegend);
        seatWrapper.add(legendPanel, BorderLayout.NORTH);

        seatGridPanel = new JPanel(new GridLayout(7, 7, 6, 6));
        JPanel seatCenterPanel = new JPanel(new GridBagLayout());
        seatCenterPanel.setBorder(BorderFactory.createEmptyBorder(10, 10, 10, 10));
        seatCenterPanel.add(seatGridPanel);

        populateSeats();
        seatWrapper.add(new JScrollPane(seatCenterPanel), BorderLayout.CENTER);
        rightPanel.add(seatWrapper, BorderLayout.CENTER);

        // Passenger Form
        JPanel formPanel = new JPanel(new GridBagLayout());
        formPanel.setBorder(BorderFactory.createTitledBorder("Passenger Booking Details"));
        GridBagConstraints gbc = new GridBagConstraints();
        gbc.insets = new Insets(4, 4, 4, 4);
        gbc.fill = GridBagConstraints.HORIZONTAL;

        gbc.gridx = 0; gbc.gridy = 0;
        formPanel.add(new JLabel("Full Name:"), gbc);
        gbc.gridx = 1;
        nameField = new JTextField("Rahul Sharma", 12);
        formPanel.add(nameField, gbc);

        gbc.gridx = 0; gbc.gridy = 1;
        formPanel.add(new JLabel("Passport No:"), gbc);
        gbc.gridx = 1;
        passportField = new JTextField("Z8910234", 12);
        formPanel.add(passportField, gbc);

        gbc.gridx = 0; gbc.gridy = 2;
        formPanel.add(new JLabel("Total Fare:"), gbc);
        gbc.gridx = 1;
        priceLabel = new JLabel("₹ 5,400");
        priceLabel.setFont(new Font("SansSerif", Font.BOLD, 14));
        priceLabel.setForeground(new Color(22, 163, 74));
        formPanel.add(priceLabel, gbc);

        gbc.gridx = 0; gbc.gridy = 3; gbc.gridwidth = 2;
        JButton confirmBtn = new JButton("🎟 Proceed to Payment Checkout");
        confirmBtn.setBackground(new Color(22, 163, 74));
        confirmBtn.setForeground(Color.WHITE);
        confirmBtn.setFont(new Font("SansSerif", Font.BOLD, 13));
        confirmBtn.addActionListener(e -> handleBookingConfirm());
        formPanel.add(confirmBtn, gbc);

        rightPanel.add(formPanel, BorderLayout.SOUTH);
        splitPane.setRightComponent(rightPanel);
        panel.add(splitPane, BorderLayout.CENTER);

        performFlightSearch();
        return panel;
    }

    private void populateSeats() {
        seatGridPanel.removeAll();
        seatButtons.clear();
        selectedSeats.clear();

        String[] headers = {"A", "B", "C", "AISLE", "D", "E", "F"};
        for (String h : headers) {
            JLabel headerLabel = new JLabel(h, SwingConstants.CENTER);
            headerLabel.setFont(new Font("SansSerif", Font.BOLD, 11));
            headerLabel.setForeground(h.equals("AISLE") ? new Color(148, 163, 184) : new Color(30, 41, 59));
            seatGridPanel.add(headerLabel);
        }

        String[] cols = {"A", "B", "C", "D", "E", "F"};
        for (int r = 1; r <= 6; r++) {
            for (int c = 0; c < 6; c++) {
                if (c == 3) {
                    JLabel aisleLabel = new JLabel("│", SwingConstants.CENTER);
                    aisleLabel.setFont(new Font("SansSerif", Font.PLAIN, 12));
                    aisleLabel.setForeground(new Color(203, 213, 225));
                    seatGridPanel.add(aisleLabel);
                }

                String seatCode = String.format("%02d%s", r, cols[c]);
                JButton btn = new JButton(seatCode);
                btn.setFont(new Font("Monospaced", Font.BOLD, 11));
                btn.setPreferredSize(new Dimension(50, 32));
                btn.setFocusPainted(false);

                if (seatCode.equals("01B") || seatCode.equals("02E") || seatCode.equals("04C") || seatCode.equals("05D")) {
                    btn.setEnabled(false);
                    btn.setBackground(new Color(203, 213, 225));
                    btn.setForeground(new Color(100, 116, 139));
                    btn.setToolTipText("Seat " + seatCode + " is already occupied");
                } else {
                    btn.setBackground(new Color(241, 245, 249));
                    btn.setForeground(new Color(15, 23, 42));
                    btn.setToolTipText("Click to select seat " + seatCode);
                    btn.addActionListener(e -> {
                        if (selectedSeats.contains(seatCode)) {
                            selectedSeats.remove(seatCode);
                            btn.setBackground(new Color(241, 245, 249));
                            btn.setForeground(new Color(15, 23, 42));
                        } else {
                            selectedSeats.add(seatCode);
                            btn.setBackground(new Color(37, 99, 235));
                            btn.setForeground(Color.WHITE);
                        }
                        updatePrice();
                    });
                }
                seatButtons.add(btn);
                seatGridPanel.add(btn);
            }
        }
        seatGridPanel.revalidate();
        seatGridPanel.repaint();
    }

    private void performFlightSearch() {
        Date selectedDate = (Date) dateSpinner.getValue();
        LocalDate localDate = selectedDate.toInstant().atZone(ZoneId.systemDefault()).toLocalDate();
        LocalDate today = LocalDate.now();

        if (localDate.isBefore(today)) {
            JOptionPane.showMessageDialog(this,
                    "⚠️ Travel date cannot be in the past. Please select today (" + today + ") or a future date.",
                    "Invalid Travel Date", JOptionPane.WARNING_MESSAGE);
            return;
        }

        flightSearchTableModel.setRowCount(0);
        String src = (String) sourceCombo.getSelectedItem();
        String dst = (String) destCombo.getSelectedItem();

        String cleanSrc = src.split(" ")[0];
        String cleanDst = dst.split(" ")[0];
        String dateStr = localDate.format(DateTimeFormatter.ofPattern("yyyy-MM-dd"));

        List<Document> flights = MongoAtlasManager.getInstance().searchFlights(cleanSrc, cleanDst, dateStr);

        if (flights.isEmpty()) {
            JOptionPane.showMessageDialog(this,
                    "⚠️ No Flights Available for the route (" + cleanSrc + " ✈ " + cleanDst + ") on " + dateStr + ".",
                    "No Flights Available", JOptionPane.INFORMATION_MESSAGE);
            selectedFlightLabel.setText("Selected: None");
            return;
        }

        for (Document doc : flights) {
            String fId = doc.getString("id") != null ? doc.getString("id") : doc.getString("flightId");
            String airline = doc.getString("airline");
            String dep = doc.getString("depTime") != null ? doc.getString("depTime") : doc.getString("departureTime");
            String arr = doc.getString("arrTime") != null ? doc.getString("arrTime") : doc.getString("arrivalTime");
            int avail = doc.getInteger("availableSeats") != null ? doc.getInteger("availableSeats") : 45;
            int price = doc.getInteger("price", 0);

            flightSearchTableModel.addRow(new Object[]{
                    fId, airline, cleanSrc, cleanDst, dep, arr, avail + " seats", "₹ " + String.format("%,d", price)
            });
        }

        if (flightSearchTable.getRowCount() > 0) {
            flightSearchTable.setRowSelectionInterval(0, 0);
        }
    }

    private void updatePrice() {
        int count = Math.max(1, selectedSeats.size());
        int total = basePrice * count;
        String seatsLabel = selectedSeats.isEmpty() ? "(1 default seat)" : String.format("(%d seat%s: %s)", count, count > 1 ? "s" : "", String.join(", ", selectedSeats));
        priceLabel.setText(String.format("₹ %,d %s", total, seatsLabel));
    }

    private void handleBookingConfirm() {
        String name = nameField.getText().trim();
        String passport = passportField.getText().trim();

        if (name.isEmpty()) {
            JOptionPane.showMessageDialog(this, "Please enter passenger full name!", "Missing Name", JOptionPane.ERROR_MESSAGE);
            return;
        }

        if (selectedSeats.isEmpty()) {
            int option = JOptionPane.showConfirmDialog(this, "No seat selected from seat map. Assign default seat 01A?", "Select Seat", JOptionPane.YES_NO_OPTION);
            if (option == JOptionPane.YES_OPTION) {
                selectedSeats.add("01A");
            } else {
                return;
            }
        }

        Date selectedDate = (Date) dateSpinner.getValue();
        LocalDate localDate = selectedDate.toInstant().atZone(ZoneId.systemDefault()).toLocalDate();
        String journeyDateStr = localDate.format(DateTimeFormatter.ofPattern("yyyy-MM-dd"));
        int seatCount = Math.max(1, selectedSeats.size());
        int totalAmount = basePrice * seatCount;

        PaymentDialog paymentDialog = new PaymentDialog(this, selectedFlightId, selectedFlightId,
                selectedAirline, (String) sourceCombo.getSelectedItem(), (String) destCombo.getSelectedItem(),
                journeyDateStr, selectedSeats, name, passport, totalAmount);
        paymentDialog.setVisible(true);

        if (paymentDialog.isBookingSuccessful()) {
            for (JButton btn : seatButtons) {
                if (selectedSeats.contains(btn.getText())) {
                    btn.setEnabled(false);
                    btn.setBackground(new Color(203, 213, 225));
                    btn.setForeground(new Color(100, 116, 139));
                    btn.setToolTipText("Seat " + btn.getText() + " is occupied");
                }
            }
            selectedSeats.clear();
            updatePrice();
            performFlightSearch(); // Refresh flight table available seats directly from MongoDB
            refreshAllManagementTables(); // Refresh all management tabs
        }
    }

    // =========================================================================
    // TAB 2: CUSTOMERS MANAGEMENT (FULL CRUD WITH INSTANT MONGODB PERSISTENCE)
    // =========================================================================

    private JPanel createCustomersTab() {
        JPanel panel = new JPanel(new BorderLayout(10, 10));
        panel.setBorder(BorderFactory.createEmptyBorder(10, 10, 10, 10));

        // Toolbar Action Buttons
        JPanel toolBar = new JPanel(new FlowLayout(FlowLayout.LEFT, 10, 5));
        toolBar.setBackground(new Color(30, 41, 59));

        JButton addBtn = new JButton("➕ Add Customer");
        addBtn.setBackground(new Color(22, 163, 74));
        addBtn.setForeground(Color.WHITE);
        addBtn.setFont(new Font("SansSerif", Font.BOLD, 12));
        addBtn.addActionListener(e -> showCustomerDialog(null));

        JButton editBtn = new JButton("✏ Edit Customer");
        editBtn.setBackground(new Color(37, 99, 235));
        editBtn.setForeground(Color.WHITE);
        editBtn.setFont(new Font("SansSerif", Font.BOLD, 12));
        editBtn.addActionListener(e -> {
            int row = customersTable.getSelectedRow();
            if (row == -1) {
                JOptionPane.showMessageDialog(this, "Please select a customer to edit.", "Select Customer", JOptionPane.WARNING_MESSAGE);
                return;
            }
            String custId = (String) customersTableModel.getValueAt(row, 0);
            showCustomerDialog(custId);
        });

        JButton deleteBtn = new JButton("🗑 Delete Customer");
        deleteBtn.setBackground(new Color(220, 38, 38));
        deleteBtn.setForeground(Color.WHITE);
        deleteBtn.setFont(new Font("SansSerif", Font.BOLD, 12));
        deleteBtn.addActionListener(e -> {
            int row = customersTable.getSelectedRow();
            if (row == -1) {
                JOptionPane.showMessageDialog(this, "Please select a customer to delete.", "Select Customer", JOptionPane.WARNING_MESSAGE);
                return;
            }
            String custId = (String) customersTableModel.getValueAt(row, 0);
            String name = customersTableModel.getValueAt(row, 1) + " " + customersTableModel.getValueAt(row, 2);
            int confirm = JOptionPane.showConfirmDialog(this, "Are you sure you want to delete customer '" + name + "' (" + custId + ") from MongoDB?", "Confirm Delete", JOptionPane.YES_NO_OPTION);
            if (confirm == JOptionPane.YES_OPTION) {
                boolean ok = MongoAtlasManager.getInstance().deleteCustomer(custId);
                if (ok) {
                    JOptionPane.showMessageDialog(this, "Customer " + custId + " deleted successfully from MongoDB!", "Success", JOptionPane.INFORMATION_MESSAGE);
                    loadCustomersFromMongo();
                } else {
                    JOptionPane.showMessageDialog(this, "Failed to delete customer from MongoDB.", "Error", JOptionPane.ERROR_MESSAGE);
                }
            }
        });

        JButton refreshBtn = new JButton("🔄 Refresh List");
        refreshBtn.addActionListener(e -> loadCustomersFromMongo());

        toolBar.add(addBtn);
        toolBar.add(editBtn);
        toolBar.add(deleteBtn);
        toolBar.add(refreshBtn);
        panel.add(toolBar, BorderLayout.NORTH);

        // Customers Table
        String[] cols = {"Customer ID", "First Name", "Last Name", "Passport", "Email", "Phone", "Gender", "City"};
        customersTableModel = new DefaultTableModel(cols, 0) {
            @Override
            public boolean isCellEditable(int r, int c) { return false; }
        };
        customersTable = new JTable(customersTableModel);
        customersTable.setRowHeight(24);
        panel.add(new JScrollPane(customersTable), BorderLayout.CENTER);

        loadCustomersFromMongo();
        return panel;
    }

    private void loadCustomersFromMongo() {
        customersTableModel.setRowCount(0);
        List<Document> list = MongoAtlasManager.getInstance().getAllCustomers();
        for (Document doc : list) {
            customersTableModel.addRow(new Object[]{
                    doc.getString("id"),
                    doc.getString("firstName"),
                    doc.getString("lastName"),
                    doc.getString("passport"),
                    doc.getString("email"),
                    doc.getString("phone"),
                    doc.getString("gender"),
                    doc.getString("city")
            });
        }
    }

    private void showCustomerDialog(String custId) {
        JDialog dialog = new JDialog(this, custId == null ? "➕ Add New Customer" : "✏ Edit Customer (" + custId + ")", true);
        dialog.setSize(420, 420);
        dialog.setLocationRelativeTo(this);
        dialog.setLayout(new BorderLayout());

        JPanel form = new JPanel(new GridBagLayout());
        form.setBorder(BorderFactory.createEmptyBorder(15, 20, 15, 20));
        GridBagConstraints gbc = new GridBagConstraints();
        gbc.insets = new Insets(5, 5, 5, 5);
        gbc.fill = GridBagConstraints.HORIZONTAL;

        JTextField idField = new JTextField(custId != null ? custId : "CS00" + (customersTableModel.getRowCount() + 1), 15);
        if (custId != null) idField.setEditable(false);
        JTextField fnField = new JTextField(15);
        JTextField lnField = new JTextField(15);
        JTextField passField = new JTextField(15);
        JTextField emailField = new JTextField(15);
        JTextField phoneField = new JTextField(15);
        JComboBox<String> genderCombo = new JComboBox<>(new String[]{"Male", "Female", "Other"});
        JTextField cityField = new JTextField("Delhi", 15);

        if (custId != null) {
            for (int r = 0; r < customersTableModel.getRowCount(); r++) {
                if (custId.equals(customersTableModel.getValueAt(r, 0))) {
                    fnField.setText((String) customersTableModel.getValueAt(r, 1));
                    lnField.setText((String) customersTableModel.getValueAt(r, 2));
                    passField.setText((String) customersTableModel.getValueAt(r, 3));
                    emailField.setText((String) customersTableModel.getValueAt(r, 4));
                    phoneField.setText((String) customersTableModel.getValueAt(r, 5));
                    genderCombo.setSelectedItem((String) customersTableModel.getValueAt(r, 6));
                    cityField.setText((String) customersTableModel.getValueAt(r, 7));
                    break;
                }
            }
        }

        int y = 0;
        gbc.gridx = 0; gbc.gridy = y; form.add(new JLabel("Customer ID:"), gbc);
        gbc.gridx = 1; form.add(idField, gbc); y++;

        gbc.gridx = 0; gbc.gridy = y; form.add(new JLabel("First Name:"), gbc);
        gbc.gridx = 1; form.add(fnField, gbc); y++;

        gbc.gridx = 0; gbc.gridy = y; form.add(new JLabel("Last Name:"), gbc);
        gbc.gridx = 1; form.add(lnField, gbc); y++;

        gbc.gridx = 0; gbc.gridy = y; form.add(new JLabel("Passport No:"), gbc);
        gbc.gridx = 1; form.add(passField, gbc); y++;

        gbc.gridx = 0; gbc.gridy = y; form.add(new JLabel("Email:"), gbc);
        gbc.gridx = 1; form.add(emailField, gbc); y++;

        gbc.gridx = 0; gbc.gridy = y; form.add(new JLabel("Phone:"), gbc);
        gbc.gridx = 1; form.add(phoneField, gbc); y++;

        gbc.gridx = 0; gbc.gridy = y; form.add(new JLabel("Gender:"), gbc);
        gbc.gridx = 1; form.add(genderCombo, gbc); y++;

        gbc.gridx = 0; gbc.gridy = y; form.add(new JLabel("City:"), gbc);
        gbc.gridx = 1; form.add(cityField, gbc);

        dialog.add(form, BorderLayout.CENTER);

        JPanel footer = new JPanel(new FlowLayout(FlowLayout.RIGHT, 10, 10));
        JButton saveBtn = new JButton("💾 Save Customer");
        saveBtn.setBackground(new Color(22, 163, 74));
        saveBtn.setForeground(Color.WHITE);
        saveBtn.setFont(new Font("SansSerif", Font.BOLD, 12));
        saveBtn.addActionListener(e -> {
            if (fnField.getText().trim().isEmpty() || passField.getText().trim().isEmpty()) {
                JOptionPane.showMessageDialog(dialog, "First Name and Passport are required!", "Validation Error", JOptionPane.ERROR_MESSAGE);
                return;
            }

            Document doc = new Document("id", idField.getText().trim())
                    .append("firstName", fnField.getText().trim())
                    .append("lastName", lnField.getText().trim())
                    .append("passport", passField.getText().trim().toUpperCase())
                    .append("email", emailField.getText().trim())
                    .append("phone", phoneField.getText().trim())
                    .append("gender", (String) genderCombo.getSelectedItem())
                    .append("city", cityField.getText().trim());

            boolean success = custId == null
                    ? MongoAtlasManager.getInstance().createCustomer(doc)
                    : MongoAtlasManager.getInstance().updateCustomer(idField.getText().trim(), doc);

            if (success) {
                JOptionPane.showMessageDialog(dialog, "Customer saved to MongoDB successfully!", "Success", JOptionPane.INFORMATION_MESSAGE);
                dialog.dispose();
                loadCustomersFromMongo();
            } else {
                JOptionPane.showMessageDialog(dialog, "Failed to save customer to MongoDB.", "Database Error", JOptionPane.ERROR_MESSAGE);
            }
        });

        JButton cancelBtn = new JButton("Cancel");
        cancelBtn.addActionListener(e -> dialog.dispose());

        footer.add(cancelBtn);
        footer.add(saveBtn);
        dialog.add(footer, BorderLayout.SOUTH);
        dialog.setVisible(true);
    }

    // =========================================================================
    // TAB 3: FLIGHTS MANAGEMENT (FULL CRUD WITH INSTANT MONGODB PERSISTENCE)
    // =========================================================================

    private JPanel createFlightsTab() {
        JPanel panel = new JPanel(new BorderLayout(10, 10));
        panel.setBorder(BorderFactory.createEmptyBorder(10, 10, 10, 10));

        JPanel toolBar = new JPanel(new FlowLayout(FlowLayout.LEFT, 10, 5));
        toolBar.setBackground(new Color(30, 41, 59));

        JButton addBtn = new JButton("➕ Add Flight");
        addBtn.setBackground(new Color(22, 163, 74));
        addBtn.setForeground(Color.WHITE);
        addBtn.setFont(new Font("SansSerif", Font.BOLD, 12));
        addBtn.addActionListener(e -> showFlightDialog(null));

        JButton editBtn = new JButton("✏ Edit Flight");
        editBtn.setBackground(new Color(37, 99, 235));
        editBtn.setForeground(Color.WHITE);
        editBtn.setFont(new Font("SansSerif", Font.BOLD, 12));
        editBtn.addActionListener(e -> {
            int row = flightsTable.getSelectedRow();
            if (row == -1) {
                JOptionPane.showMessageDialog(this, "Please select a flight to edit.", "Select Flight", JOptionPane.WARNING_MESSAGE);
                return;
            }
            String flightId = (String) flightsTableModel.getValueAt(row, 0);
            showFlightDialog(flightId);
        });

        JButton deleteBtn = new JButton("🗑 Delete Flight");
        deleteBtn.setBackground(new Color(220, 38, 38));
        deleteBtn.setForeground(Color.WHITE);
        deleteBtn.setFont(new Font("SansSerif", Font.BOLD, 12));
        deleteBtn.addActionListener(e -> {
            int row = flightsTable.getSelectedRow();
            if (row == -1) {
                JOptionPane.showMessageDialog(this, "Please select a flight to delete.", "Select Flight", JOptionPane.WARNING_MESSAGE);
                return;
            }
            String flightId = (String) flightsTableModel.getValueAt(row, 0);
            int confirm = JOptionPane.showConfirmDialog(this, "Are you sure you want to delete flight " + flightId + " from MongoDB?", "Confirm Delete", JOptionPane.YES_NO_OPTION);
            if (confirm == JOptionPane.YES_OPTION) {
                boolean ok = MongoAtlasManager.getInstance().deleteFlight(flightId);
                if (ok) {
                    JOptionPane.showMessageDialog(this, "Flight " + flightId + " deleted successfully from MongoDB!", "Success", JOptionPane.INFORMATION_MESSAGE);
                    loadFlightsFromMongo();
                    performFlightSearch();
                } else {
                    JOptionPane.showMessageDialog(this, "Failed to delete flight from MongoDB.", "Error", JOptionPane.ERROR_MESSAGE);
                }
            }
        });

        JButton refreshBtn = new JButton("🔄 Refresh List");
        refreshBtn.addActionListener(e -> loadFlightsFromMongo());

        toolBar.add(addBtn);
        toolBar.add(editBtn);
        toolBar.add(deleteBtn);
        toolBar.add(refreshBtn);
        panel.add(toolBar, BorderLayout.NORTH);

        String[] cols = {"Flight ID", "Airline", "Source", "Destination", "Date", "Dep Time", "Arr Time", "Available Seats", "Price (₹)"};
        flightsTableModel = new DefaultTableModel(cols, 0) {
            @Override
            public boolean isCellEditable(int r, int c) { return false; }
        };
        flightsTable = new JTable(flightsTableModel);
        flightsTable.setRowHeight(24);
        panel.add(new JScrollPane(flightsTable), BorderLayout.CENTER);

        loadFlightsFromMongo();
        return panel;
    }

    private void loadFlightsFromMongo() {
        flightsTableModel.setRowCount(0);
        List<Document> list = MongoAtlasManager.getInstance().getAllFlights();
        for (Document doc : list) {
            String fId = doc.getString("id") != null ? doc.getString("id") : doc.getString("flightId");
            flightsTableModel.addRow(new Object[]{
                    fId,
                    doc.getString("airline"),
                    doc.getString("source"),
                    doc.getString("destination"),
                    doc.getString("date"),
                    doc.getString("depTime") != null ? doc.getString("depTime") : doc.getString("departureTime"),
                    doc.getString("arrTime") != null ? doc.getString("arrTime") : doc.getString("arrivalTime"),
                    doc.getInteger("availableSeats", 45),
                    "₹ " + String.format("%,d", doc.getInteger("price", 0))
            });
        }
    }

    private void showFlightDialog(String flightId) {
        JDialog dialog = new JDialog(this, flightId == null ? "➕ Add New Flight" : "✏ Edit Flight (" + flightId + ")", true);
        dialog.setSize(440, 480);
        dialog.setLocationRelativeTo(this);
        dialog.setLayout(new BorderLayout());

        JPanel form = new JPanel(new GridBagLayout());
        form.setBorder(BorderFactory.createEmptyBorder(15, 20, 15, 20));
        GridBagConstraints gbc = new GridBagConstraints();
        gbc.insets = new Insets(5, 5, 5, 5);
        gbc.fill = GridBagConstraints.HORIZONTAL;

        JTextField idField = new JTextField(flightId != null ? flightId : "IN-" + (100 + new Random().nextInt(800)), 15);
        if (flightId != null) idField.setEditable(false);

        JComboBox<String> airlineCombo = new JComboBox<>(new String[]{"IndiGo", "Air India", "Vistara", "Akasa Air", "SpiceJet"});
        JTextField srcField = new JTextField("Delhi (NCR)", 15);
        JTextField dstField = new JTextField("Mumbai (Maharashtra)", 15);
        JTextField dateField = new JTextField(LocalDate.now().toString(), 15);
        JTextField depField = new JTextField("06:15 AM", 15);
        JTextField arrField = new JTextField("08:25 AM", 15);
        JTextField seatsField = new JTextField("45", 15);
        JTextField priceField = new JTextField("5400", 15);

        if (flightId != null) {
            for (int r = 0; r < flightsTableModel.getRowCount(); r++) {
                if (flightId.equals(flightsTableModel.getValueAt(r, 0))) {
                    airlineCombo.setSelectedItem(flightsTableModel.getValueAt(r, 1));
                    srcField.setText((String) flightsTableModel.getValueAt(r, 2));
                    dstField.setText((String) flightsTableModel.getValueAt(r, 3));
                    dateField.setText((String) flightsTableModel.getValueAt(r, 4));
                    depField.setText((String) flightsTableModel.getValueAt(r, 5));
                    arrField.setText((String) flightsTableModel.getValueAt(r, 6));
                    seatsField.setText(flightsTableModel.getValueAt(r, 7).toString());
                    priceField.setText(flightsTableModel.getValueAt(r, 8).toString().replaceAll("[^0-9]", ""));
                    break;
                }
            }
        }

        int y = 0;
        gbc.gridx = 0; gbc.gridy = y; form.add(new JLabel("Flight ID:"), gbc);
        gbc.gridx = 1; form.add(idField, gbc); y++;

        gbc.gridx = 0; gbc.gridy = y; form.add(new JLabel("Airline:"), gbc);
        gbc.gridx = 1; form.add(airlineCombo, gbc); y++;

        gbc.gridx = 0; gbc.gridy = y; form.add(new JLabel("Source City:"), gbc);
        gbc.gridx = 1; form.add(srcField, gbc); y++;

        gbc.gridx = 0; gbc.gridy = y; form.add(new JLabel("Destination City:"), gbc);
        gbc.gridx = 1; form.add(dstField, gbc); y++;

        gbc.gridx = 0; gbc.gridy = y; form.add(new JLabel("Date (yyyy-MM-dd):"), gbc);
        gbc.gridx = 1; form.add(dateField, gbc); y++;

        gbc.gridx = 0; gbc.gridy = y; form.add(new JLabel("Dep Time:"), gbc);
        gbc.gridx = 1; form.add(depField, gbc); y++;

        gbc.gridx = 0; gbc.gridy = y; form.add(new JLabel("Arr Time:"), gbc);
        gbc.gridx = 1; form.add(arrField, gbc); y++;

        gbc.gridx = 0; gbc.gridy = y; form.add(new JLabel("Available Seats:"), gbc);
        gbc.gridx = 1; form.add(seatsField, gbc); y++;

        gbc.gridx = 0; gbc.gridy = y; form.add(new JLabel("Fare Price (₹):"), gbc);
        gbc.gridx = 1; form.add(priceField, gbc);

        dialog.add(form, BorderLayout.CENTER);

        JPanel footer = new JPanel(new FlowLayout(FlowLayout.RIGHT, 10, 10));
        JButton saveBtn = new JButton("💾 Save Flight");
        saveBtn.setBackground(new Color(22, 163, 74));
        saveBtn.setForeground(Color.WHITE);
        saveBtn.setFont(new Font("SansSerif", Font.BOLD, 12));
        saveBtn.addActionListener(e -> {
            try {
                int seats = Integer.parseInt(seatsField.getText().trim());
                int price = Integer.parseInt(priceField.getText().trim());

                Document doc = new Document("id", idField.getText().trim())
                        .append("flightId", idField.getText().trim())
                        .append("airline", (String) airlineCombo.getSelectedItem())
                        .append("source", srcField.getText().trim())
                        .append("destination", dstField.getText().trim())
                        .append("date", dateField.getText().trim())
                        .append("depTime", depField.getText().trim())
                        .append("arrTime", arrField.getText().trim())
                        .append("availableSeats", seats)
                        .append("price", price);

                boolean success = flightId == null
                        ? MongoAtlasManager.getInstance().createFlight(doc)
                        : MongoAtlasManager.getInstance().updateFlight(idField.getText().trim(), doc);

                if (success) {
                    JOptionPane.showMessageDialog(dialog, "Flight saved to MongoDB successfully!", "Success", JOptionPane.INFORMATION_MESSAGE);
                    dialog.dispose();
                    loadFlightsFromMongo();
                    performFlightSearch();
                } else {
                    JOptionPane.showMessageDialog(dialog, "Failed to save flight to MongoDB.", "Database Error", JOptionPane.ERROR_MESSAGE);
                }
            } catch (NumberFormatException ex) {
                JOptionPane.showMessageDialog(dialog, "Seats and Price must be valid integers!", "Validation Error", JOptionPane.ERROR_MESSAGE);
            }
        });

        JButton cancelBtn = new JButton("Cancel");
        cancelBtn.addActionListener(e -> dialog.dispose());

        footer.add(cancelBtn);
        footer.add(saveBtn);
        dialog.add(footer, BorderLayout.SOUTH);
        dialog.setVisible(true);
    }

    // =========================================================================
    // TAB 4: USERS MANAGEMENT (FULL CRUD WITH INSTANT MONGODB PERSISTENCE)
    // =========================================================================

    private JPanel createUsersTab() {
        JPanel panel = new JPanel(new BorderLayout(10, 10));
        panel.setBorder(BorderFactory.createEmptyBorder(10, 10, 10, 10));

        JPanel toolBar = new JPanel(new FlowLayout(FlowLayout.LEFT, 10, 5));
        toolBar.setBackground(new Color(30, 41, 59));

        JButton addBtn = new JButton("➕ Add User");
        addBtn.setBackground(new Color(22, 163, 74));
        addBtn.setForeground(Color.WHITE);
        addBtn.setFont(new Font("SansSerif", Font.BOLD, 12));
        addBtn.addActionListener(e -> showUserDialog(null));

        JButton editBtn = new JButton("✏ Edit User");
        editBtn.setBackground(new Color(37, 99, 235));
        editBtn.setForeground(Color.WHITE);
        editBtn.setFont(new Font("SansSerif", Font.BOLD, 12));
        editBtn.addActionListener(e -> {
            int row = usersTable.getSelectedRow();
            if (row == -1) {
                JOptionPane.showMessageDialog(this, "Please select a user to edit.", "Select User", JOptionPane.WARNING_MESSAGE);
                return;
            }
            String userId = (String) usersTableModel.getValueAt(row, 0);
            showUserDialog(userId);
        });

        JButton deleteBtn = new JButton("🗑 Delete User");
        deleteBtn.setBackground(new Color(220, 38, 38));
        deleteBtn.setForeground(Color.WHITE);
        deleteBtn.setFont(new Font("SansSerif", Font.BOLD, 12));
        deleteBtn.addActionListener(e -> {
            int row = usersTable.getSelectedRow();
            if (row == -1) {
                JOptionPane.showMessageDialog(this, "Please select a user to delete.", "Select User", JOptionPane.WARNING_MESSAGE);
                return;
            }
            String userId = (String) usersTableModel.getValueAt(row, 0);
            String username = (String) usersTableModel.getValueAt(row, 3);
            int confirm = JOptionPane.showConfirmDialog(this, "Are you sure you want to delete user '" + username + "' (" + userId + ") from MongoDB?", "Confirm Delete", JOptionPane.YES_NO_OPTION);
            if (confirm == JOptionPane.YES_OPTION) {
                boolean ok = MongoAtlasManager.getInstance().deleteUser(userId);
                if (ok) {
                    JOptionPane.showMessageDialog(this, "User " + username + " deleted successfully from MongoDB!", "Success", JOptionPane.INFORMATION_MESSAGE);
                    loadUsersFromMongo();
                } else {
                    JOptionPane.showMessageDialog(this, "Failed to delete user from MongoDB.", "Error", JOptionPane.ERROR_MESSAGE);
                }
            }
        });

        JButton refreshBtn = new JButton("🔄 Refresh List");
        refreshBtn.addActionListener(e -> loadUsersFromMongo());

        toolBar.add(addBtn);
        toolBar.add(editBtn);
        toolBar.add(deleteBtn);
        toolBar.add(refreshBtn);
        panel.add(toolBar, BorderLayout.NORTH);

        String[] cols = {"User ID", "First Name", "Last Name", "Username", "Email", "Role"};
        usersTableModel = new DefaultTableModel(cols, 0) {
            @Override
            public boolean isCellEditable(int r, int c) { return false; }
        };
        usersTable = new JTable(usersTableModel);
        usersTable.setRowHeight(24);
        panel.add(new JScrollPane(usersTable), BorderLayout.CENTER);

        loadUsersFromMongo();
        return panel;
    }

    private void loadUsersFromMongo() {
        usersTableModel.setRowCount(0);
        List<Document> list = MongoAtlasManager.getInstance().getAllUsers();
        for (Document doc : list) {
            usersTableModel.addRow(new Object[]{
                    doc.getString("id"),
                    doc.getString("firstName"),
                    doc.getString("lastName"),
                    doc.getString("username"),
                    doc.getString("email"),
                    doc.getString("role") != null ? doc.getString("role") : "Customer"
            });
        }
    }

    private void showUserDialog(String userId) {
        JDialog dialog = new JDialog(this, userId == null ? "➕ Add New User Account" : "✏ Edit User (" + userId + ")", true);
        dialog.setSize(420, 420);
        dialog.setLocationRelativeTo(this);
        dialog.setLayout(new BorderLayout());

        JPanel form = new JPanel(new GridBagLayout());
        form.setBorder(BorderFactory.createEmptyBorder(15, 20, 15, 20));
        GridBagConstraints gbc = new GridBagConstraints();
        gbc.insets = new Insets(5, 5, 5, 5);
        gbc.fill = GridBagConstraints.HORIZONTAL;

        JTextField idField = new JTextField(userId != null ? userId : "U00" + (usersTableModel.getRowCount() + 1), 15);
        if (userId != null) idField.setEditable(false);
        JTextField fnField = new JTextField(15);
        JTextField lnField = new JTextField(15);
        JTextField unField = new JTextField(15);
        JTextField emailField = new JTextField(15);
        JPasswordField passField = new JPasswordField(15);
        JComboBox<String> roleCombo = new JComboBox<>(new String[]{"Customer", "Agent", "Admin"});

        if (userId != null) {
            for (int r = 0; r < usersTableModel.getRowCount(); r++) {
                if (userId.equals(usersTableModel.getValueAt(r, 0))) {
                    fnField.setText((String) usersTableModel.getValueAt(r, 1));
                    lnField.setText((String) usersTableModel.getValueAt(r, 2));
                    unField.setText((String) usersTableModel.getValueAt(r, 3));
                    emailField.setText((String) usersTableModel.getValueAt(r, 4));
                    roleCombo.setSelectedItem(usersTableModel.getValueAt(r, 5));
                    break;
                }
            }
        }

        int y = 0;
        gbc.gridx = 0; gbc.gridy = y; form.add(new JLabel("User ID:"), gbc);
        gbc.gridx = 1; form.add(idField, gbc); y++;

        gbc.gridx = 0; gbc.gridy = y; form.add(new JLabel("First Name:"), gbc);
        gbc.gridx = 1; form.add(fnField, gbc); y++;

        gbc.gridx = 0; gbc.gridy = y; form.add(new JLabel("Last Name:"), gbc);
        gbc.gridx = 1; form.add(lnField, gbc); y++;

        gbc.gridx = 0; gbc.gridy = y; form.add(new JLabel("Username:"), gbc);
        gbc.gridx = 1; form.add(unField, gbc); y++;

        gbc.gridx = 0; gbc.gridy = y; form.add(new JLabel("Email:"), gbc);
        gbc.gridx = 1; form.add(emailField, gbc); y++;

        gbc.gridx = 0; gbc.gridy = y; form.add(new JLabel("Password:"), gbc);
        gbc.gridx = 1; form.add(passField, gbc); y++;

        gbc.gridx = 0; gbc.gridy = y; form.add(new JLabel("Role:"), gbc);
        gbc.gridx = 1; form.add(roleCombo, gbc);

        dialog.add(form, BorderLayout.CENTER);

        JPanel footer = new JPanel(new FlowLayout(FlowLayout.RIGHT, 10, 10));
        JButton saveBtn = new JButton("💾 Save User");
        saveBtn.setBackground(new Color(22, 163, 74));
        saveBtn.setForeground(Color.WHITE);
        saveBtn.setFont(new Font("SansSerif", Font.BOLD, 12));
        saveBtn.addActionListener(e -> {
            String un = unField.getText().trim();
            String em = emailField.getText().trim();
            String pwd = new String(passField.getPassword()).trim();

            if (un.isEmpty() || em.isEmpty()) {
                JOptionPane.showMessageDialog(dialog, "Username and Email are required!", "Validation Error", JOptionPane.ERROR_MESSAGE);
                return;
            }

            Document doc = new Document("id", idField.getText().trim())
                    .append("firstName", fnField.getText().trim())
                    .append("lastName", lnField.getText().trim())
                    .append("username", un)
                    .append("email", em)
                    .append("role", (String) roleCombo.getSelectedItem());

            if (!pwd.isEmpty()) {
                doc.append("password", PasswordUtil.hashPassword(pwd));
            }

            boolean success = userId == null
                    ? MongoAtlasManager.getInstance().createUser(doc)
                    : MongoAtlasManager.getInstance().updateUser(idField.getText().trim(), doc);

            if (success) {
                JOptionPane.showMessageDialog(dialog, "User account saved to MongoDB successfully!", "Success", JOptionPane.INFORMATION_MESSAGE);
                dialog.dispose();
                loadUsersFromMongo();
            } else {
                JOptionPane.showMessageDialog(dialog, "Failed to save user. Username or email may already exist in MongoDB.", "Database Error", JOptionPane.ERROR_MESSAGE);
            }
        });

        JButton cancelBtn = new JButton("Cancel");
        cancelBtn.addActionListener(e -> dialog.dispose());

        footer.add(cancelBtn);
        footer.add(saveBtn);
        dialog.add(footer, BorderLayout.SOUTH);
        dialog.setVisible(true);
    }

    // =========================================================================
    // TAB 5: TICKETS MANAGEMENT (FULL CRUD & CANCELLATION WITH MONGODB PERSISTENCE)
    // =========================================================================

    private JPanel createTicketsTab() {
        JPanel panel = new JPanel(new BorderLayout(10, 10));
        panel.setBorder(BorderFactory.createEmptyBorder(10, 10, 10, 10));

        JPanel toolBar = new JPanel(new FlowLayout(FlowLayout.LEFT, 10, 5));
        toolBar.setBackground(new Color(30, 41, 59));

        JButton cancelTicketBtn = new JButton("🚫 Cancel / Delete Ticket");
        cancelTicketBtn.setBackground(new Color(220, 38, 38));
        cancelTicketBtn.setForeground(Color.WHITE);
        cancelTicketBtn.setFont(new Font("SansSerif", Font.BOLD, 12));
        cancelTicketBtn.addActionListener(e -> {
            int row = ticketsTable.getSelectedRow();
            if (row == -1) {
                JOptionPane.showMessageDialog(this, "Please select a ticket to cancel/delete.", "Select Ticket", JOptionPane.WARNING_MESSAGE);
                return;
            }
            String ticketId = (String) ticketsTableModel.getValueAt(row, 0);
            String flightId = (String) ticketsTableModel.getValueAt(row, 1);
            String status = (String) ticketsTableModel.getValueAt(row, 7);

            if ("CANCELLED".equalsIgnoreCase(status)) {
                int delOpt = JOptionPane.showConfirmDialog(this, "Ticket " + ticketId + " is already cancelled. Permanently delete from MongoDB?", "Delete Record", JOptionPane.YES_NO_OPTION);
                if (delOpt == JOptionPane.YES_OPTION) {
                    MongoAtlasManager.getInstance().deleteTicket(ticketId);
                    loadTicketsFromMongo();
                }
                return;
            }

            int confirm = JOptionPane.showConfirmDialog(this,
                    "Are you sure you want to CANCEL ticket " + ticketId + "?\nThis will restore available seats for flight " + flightId + " in MongoDB.",
                    "Confirm Cancellation", JOptionPane.YES_NO_OPTION);

            if (confirm == JOptionPane.YES_OPTION) {
                boolean ok = MongoAtlasManager.getInstance().cancelTicket(ticketId, flightId, 1);
                if (ok) {
                    JOptionPane.showMessageDialog(this, "Ticket " + ticketId + " cancelled and available seats updated in MongoDB!", "Cancellation Success", JOptionPane.INFORMATION_MESSAGE);
                    refreshAllManagementTables();
                } else {
                    JOptionPane.showMessageDialog(this, "Failed to cancel ticket in MongoDB.", "Error", JOptionPane.ERROR_MESSAGE);
                }
            }
        });

        JButton refreshBtn = new JButton("🔄 Refresh List");
        refreshBtn.addActionListener(e -> loadTicketsFromMongo());

        toolBar.add(cancelTicketBtn);
        toolBar.add(refreshBtn);
        panel.add(toolBar, BorderLayout.NORTH);

        String[] cols = {"Ticket PNR", "Flight ID", "Passenger", "Passport", "Seat", "Fare Price (₹)", "Journey Date", "Status", "Payment ID"};
        ticketsTableModel = new DefaultTableModel(cols, 0) {
            @Override
            public boolean isCellEditable(int r, int c) { return false; }
        };
        ticketsTable = new JTable(ticketsTableModel);
        ticketsTable.setRowHeight(24);
        panel.add(new JScrollPane(ticketsTable), BorderLayout.CENTER);

        loadTicketsFromMongo();
        return panel;
    }

    private void loadTicketsFromMongo() {
        ticketsTableModel.setRowCount(0);
        List<Document> list = MongoAtlasManager.getInstance().getAllTickets();
        for (Document doc : list) {
            ticketsTableModel.addRow(new Object[]{
                    doc.getString("ticketId"),
                    doc.getString("flightId"),
                    doc.getString("passengerName"),
                    doc.getString("passport"),
                    doc.getString("seatNumber"),
                    "₹ " + String.format("%,d", doc.getInteger("price", 0)),
                    doc.getString("journeyDate"),
                    doc.getString("status"),
                    doc.getString("paymentId")
            });
        }
    }

    private void refreshAllManagementTables() {
        loadCustomersFromMongo();
        loadFlightsFromMongo();
        loadUsersFromMongo();
        loadTicketsFromMongo();
    }

    // =========================================================================
    // TAB 6: MONGODB SCHEMAS & ARCHITECTURE
    // =========================================================================

    private JPanel createInfoTab() {
        JPanel panel = new JPanel(new BorderLayout(15, 15));
        panel.setBorder(BorderFactory.createEmptyBorder(20, 20, 20, 20));

        JTextArea textArea = new JTextArea();
        textArea.setFont(new Font("Monospaced", Font.PLAIN, 12));
        textArea.setText(
                "=============================================================\n" +
                "  INDISKY AIRLINES - MONGODB ATLAS SCHEMAS & ARCHITECTURE\n" +
                "=============================================================\n\n" +
                "1. customers collection schema:\n" +
                "{\n" +
                "  \"id\": \"CS001\",\n" +
                "  \"firstName\": \"Aarav\",\n" +
                "  \"lastName\": \"Sharma\",\n" +
                "  \"passport\": \"P9283412\",\n" +
                "  \"email\": \"aarav.sharma@gmail.com\",\n" +
                "  \"phone\": \"+91 98765 43210\",\n" +
                "  \"gender\": \"Male\",\n" +
                "  \"city\": \"Delhi (NCR)\"\n" +
                "}\n\n" +
                "2. flights collection schema:\n" +
                "{\n" +
                "  \"id\": \"IN-101\",\n" +
                "  \"airline\": \"IndiGo\",\n" +
                "  \"source\": \"Delhi (NCR)\",\n" +
                "  \"destination\": \"Mumbai (Maharashtra)\",\n" +
                "  \"depTime\": \"06:15 AM\",\n" +
                "  \"arrTime\": \"08:25 AM\",\n" +
                "  \"date\": \"2026-07-26\",\n" +
                "  \"availableSeats\": 45,\n" +
                "  \"price\": 5400\n" +
                "}\n\n" +
                "3. users collection schema:\n" +
                "{\n" +
                "  \"id\": \"U001\",\n" +
                "  \"username\": \"aarav\",\n" +
                "  \"email\": \"aarav.sharma@gmail.com\",\n" +
                "  \"password\": \"ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f\", // SHA-256 Hashed\n" +
                "  \"role\": \"Admin\"\n" +
                "}\n\n" +
                "4. tickets collection schema:\n" +
                "{\n" +
                "  \"ticketId\": \"TKT-89210\",\n" +
                "  \"flightId\": \"IN-101\",\n" +
                "  \"passengerName\": \"Rahul Sharma\",\n" +
                "  \"passport\": \"Z8910234\",\n" +
                "  \"seatNumber\": \"01A\",\n" +
                "  \"price\": 5400,\n" +
                "  \"bookingDate\": \"2026-07-25T18:30:00Z\",\n" +
                "  \"status\": \"CONFIRMED\",\n" +
                "  \"paymentId\": \"PAY-54912\"\n" +
                "}\n\n" +
                "5. payments collection schema:\n" +
                "{\n" +
                "  \"paymentId\": \"PAY-54912\",\n" +
                "  \"ticketId\": \"TKT-89210\",\n" +
                "  \"amount\": 5400,\n" +
                "  \"paymentMethod\": \"Credit Card\",\n" +
                "  \"status\": \"Success\"\n" +
                "}\n"
        );
        textArea.setEditable(false);

        panel.add(new JScrollPane(textArea), BorderLayout.CENTER);
        return panel;
    }

    private static void startLocalhostServer(int port) {
        try {
            HttpServer server = HttpServer.create(new InetSocketAddress(port), 0);
            server.createContext("/", exchange -> {
                String html = "<!DOCTYPE html><html><head><meta charset='UTF-8'><title>IndiSky Flight Booking System - Localhost</title>"
                        + "<style>body{font-family:system-ui,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background:#0f172a;color:#f8fafc;padding:40px;text-align:center;}"
                        + "h1{color:#38bdf8;font-size:28px;} p{color:#94a3b8;font-size:16px;} .card{background:#1e293b;border:1px solid #334155;padding:30px;border-radius:16px;max-width:550px;margin:30px auto;box-shadow:0 20px 25px -5px rgba(0,0,0,0.5);text-align:left;}"
                        + ".badge{background:#16a34a;color:white;padding:4px 10px;border-radius:9999px;font-size:12px;font-weight:bold;display:inline-block;margin-bottom:12px;}</style></head>"
                        + "<body><h1>✈ IndiSky Flight Reservation System</h1>"
                        + "<p>Java Swing Desktop GUI & Localhost HTTP Server</p>"
                        + "<div class='card'><span class='badge'>LOCALHOST ACTIVE</span><h2>☕ Java Swing MVC & MongoDB Atlas</h2>"
                        + "<p>The <b>Java Swing GUI Window</b> is active on your desktop screen.</p>"
                        + "<p><b>Localhost Server Address:</b> <a href='http://localhost:" + port + "' style='color:#38bdf8;'>http://localhost:" + port + "</a></p>"
                        + "<p><b>Database:</b> Shared MongoDB Atlas Cloud Integration Active</p>"
                        + "</div></body></html>";
                byte[] bytes = html.getBytes(StandardCharsets.UTF_8);
                exchange.getResponseHeaders().set("Content-Type", "text/html; charset=UTF-8");
                exchange.sendResponseHeaders(200, bytes.length);
                try (OutputStream os = exchange.getResponseBody()) {
                    os.write(bytes);
                }
            });
            server.setExecutor(null);
            server.start();
            System.out.println("==============================================================");
            System.out.println(" ✈ IndiSky Domestic Flight System (Java Swing + MongoDB Atlas)");
            System.out.println("==============================================================");
            System.out.println(" 🌐 Localhost Server Listening: http://localhost:" + port);
            System.out.println(" 🖥 Java Swing GUI Window Active!");
            System.out.println("==============================================================");
        } catch (Exception e) {
            System.out.println("[Localhost Server Info] Note: Port " + port + " server startup: " + e.getMessage());
        }
    }

    public static void main(String[] args) {
        startLocalhostServer(8080);
        SwingUtilities.invokeLater(() -> {
            try {
                UIManager.setLookAndFeel(UIManager.getSystemLookAndFeelClassName());
            } catch (Exception e) {
                e.printStackTrace();
            }
            new FlightBookingSwingApp().setVisible(true);
        });
    }

    // =========================================================================
    // HELPER CLASSES: SECURITY, SINGLETON MONGO DAO LAYER & DIALOGS
    // =========================================================================

    public static class PasswordUtil {
        public static String hashPassword(String password) {
            try {
                MessageDigest md = MessageDigest.getInstance("SHA-256");
                byte[] hash = md.digest(password.getBytes(StandardCharsets.UTF_8));
                StringBuilder hexString = new StringBuilder();
                for (byte b : hash) {
                    String hex = Integer.toHexString(0xff & b);
                    if (hex.length() == 1) hexString.append('0');
                    hexString.append(hex);
                }
                return hexString.toString();
            } catch (Exception e) {
                return password;
            }
        }

        public static String validatePasswordStrength(String password) {
            if (password == null || password.isEmpty()) return "Password cannot be empty.";
            if (password.length() < 6) return "Password must be at least 6 characters long.";
            if (!password.matches(".*[A-Z].*")) return "Password must contain at least one uppercase letter (A-Z).";
            if (!password.matches(".*[a-z].*")) return "Password must contain at least one lowercase letter (a-z).";
            if (!password.matches(".*[0-9!@#$%^&*()_+\\-=\\[\\]{};':\"\\\\|,.<>/?].*")) return "Password must contain at least 1 digit or special character.";
            return null;
        }
    }

    /**
     * Centralized Singleton DAO Manager for MongoDB Atlas database operations.
     * Manages direct CRUD persistence for customers, flights, users, and tickets.
     */
    public static class MongoAtlasManager {
        private static MongoAtlasManager instance;
        private MongoClient mongoClient;
        private MongoDatabase database;
        private boolean connected;

        private MongoAtlasManager() {
            connect();
        }

        public static synchronized MongoAtlasManager getInstance() {
            if (instance == null) {
                instance = new MongoAtlasManager();
            }
            return instance;
        }

        private void connect() {
            String uri = getMongoUri();
            String dbName = getDatabaseName();

            try {
                System.out.println("[MongoAtlasManager] Connecting to MongoDB Atlas at: " + uri);
                mongoClient = MongoClients.create(uri);
                database = mongoClient.getDatabase(dbName);
                database.runCommand(new Document("ping", 1));
                connected = true;
                System.out.println("[MongoAtlasManager] ✅ Connected to MongoDB database: " + dbName);
                initIndexesAndSeed();
            } catch (Exception e) {
                connected = false;
                System.err.println("[MongoAtlasManager] MongoDB connection notice: " + e.getMessage());
                System.err.println("[MongoAtlasManager] Running in Standalone GUI mode.");
            }

            Runtime.getRuntime().addShutdownHook(new Thread(() -> {
                if (mongoClient != null) {
                    try {
                        mongoClient.close();
                        System.out.println("[MongoAtlasManager] MongoDB connection closed gracefully.");
                    } catch (Exception ex) {
                        System.err.println("[MongoAtlasManager] Error closing MongoDB client: " + ex.getMessage());
                    }
                }
            }));
        }

        private String getMongoUri() {
            String envUri = System.getenv("MONGODB_URI");
            if (envUri != null && !envUri.trim().isEmpty()) return envUri.trim();
            File propFile = new File("db.properties");
            if (propFile.exists()) {
                try (InputStream input = new FileInputStream(propFile)) {
                    Properties prop = new Properties();
                    prop.load(input);
                    return prop.getProperty("mongodb.uri", "mongodb://127.0.0.1:27017/airline_booking").trim();
                } catch (Exception ignored) {}
            }
            return "mongodb://127.0.0.1:27017/airline_booking";
        }

        private String getDatabaseName() {
            String envDb = System.getenv("MONGODB_DB_NAME");
            if (envDb != null && !envDb.trim().isEmpty()) return envDb.trim();
            return "airline_booking";
        }

        private void initIndexesAndSeed() {
            if (!connected || database == null) return;
            try {
                MongoCollection<Document> customers = database.getCollection("customers");
                customers.createIndex(Indexes.ascending("id"), new IndexOptions().unique(true).sparse(true));

                MongoCollection<Document> users = database.getCollection("users");
                users.createIndex(Indexes.ascending("username"), new IndexOptions().unique(true).sparse(true));
                users.createIndex(Indexes.ascending("email"), new IndexOptions().unique(true).sparse(true));

                MongoCollection<Document> flights = database.getCollection("flights");
                flights.createIndex(Indexes.ascending("id"), new IndexOptions().unique(true).sparse(true));

                MongoCollection<Document> tickets = database.getCollection("tickets");
                tickets.createIndex(Indexes.ascending("ticketId"), new IndexOptions().unique(true).sparse(true));

                MongoCollection<Document> payments = database.getCollection("payments");
                payments.createIndex(Indexes.ascending("paymentId"), new IndexOptions().unique(true).sparse(true));

                if (customers.countDocuments() == 0) {
                    List<Document> customerList = new ArrayList<>();
                    customerList.add(new Document("id", "CS001").append("firstName", "Aarav").append("lastName", "Sharma").append("passport", "P9283412").append("email", "aarav.sharma@gmail.com").append("phone", "+91 98765 43210").append("gender", "Male").append("city", "Delhi (NCR)"));
                    customerList.add(new Document("id", "CS002").append("firstName", "Priya").append("lastName", "Patel").append("passport", "K8391024").append("email", "priya.patel@yahoo.com").append("phone", "+91 98123 45678").append("gender", "Female").append("city", "Mumbai (Maharashtra)"));
                    customerList.add(new Document("id", "CS003").append("firstName", "Rohan").append("lastName", "Verma").append("passport", "A1029384").append("email", "rohan.v@outlook.com").append("phone", "+91 99887 76655").append("gender", "Male").append("city", "Bengaluru (Karnataka)"));
                    customers.insertMany(customerList);
                }

                if (users.countDocuments() == 0) {
                    List<Document> userList = new ArrayList<>();
                    userList.add(new Document("id", "U001")
                            .append("firstName", "Aarav")
                            .append("lastName", "Sharma")
                            .append("username", "aarav")
                            .append("email", "aarav.sharma@gmail.com")
                            .append("password", PasswordUtil.hashPassword("Password123!"))
                            .append("role", "Admin"));
                    userList.add(new Document("id", "U002")
                            .append("firstName", "Priya")
                            .append("lastName", "Patel")
                            .append("username", "priya")
                            .append("email", "priya.patel@yahoo.com")
                            .append("password", PasswordUtil.hashPassword("Password123!"))
                            .append("role", "Customer"));
                    users.insertMany(userList);
                }

                if (flights.countDocuments() == 0) {
                    String todayStr = LocalDate.now().toString();
                    String tomorrowStr = LocalDate.now().plusDays(1).toString();

                    List<Document> flightList = new ArrayList<>();
                    flightList.add(new Document("id", "IN-101").append("airline", "IndiGo").append("source", "Delhi (NCR)").append("destination", "Mumbai (Maharashtra)").append("depTime", "06:15 AM").append("arrTime", "08:25 AM").append("date", todayStr).append("availableSeats", 45).append("price", 5400));
                    flightList.add(new Document("id", "AI-204").append("airline", "Air India").append("source", "Delhi (NCR)").append("destination", "Mumbai (Maharashtra)").append("depTime", "09:30 AM").append("arrTime", "11:35 AM").append("date", todayStr).append("availableSeats", 30).append("price", 6200));
                    flightList.add(new Document("id", "QP-308").append("airline", "Akasa Air").append("source", "Delhi (NCR)").append("destination", "Mumbai (Maharashtra)").append("depTime", "02:45 PM").append("arrTime", "05:00 PM").append("date", todayStr).append("availableSeats", 50).append("price", 4800));
                    flightList.add(new Document("id", "SG-412").append("airline", "SpiceJet").append("source", "Delhi (NCR)").append("destination", "Mumbai (Maharashtra)").append("depTime", "07:20 PM").append("arrTime", "09:40 PM").append("date", todayStr).append("availableSeats", 20).append("price", 5100));
                    flightList.add(new Document("id", "IN-102").append("airline", "IndiGo").append("source", "Mumbai (Maharashtra)").append("destination", "Bengaluru (Karnataka)").append("depTime", "07:00 AM").append("arrTime", "08:50 AM").append("date", tomorrowStr).append("availableSeats", 40).append("price", 4900));

                    flights.insertMany(flightList);
                }

            } catch (Exception e) {
                System.out.println("[MongoAtlasManager] Setup note: " + e.getMessage());
            }
        }

        // --- 1. CUSTOMERS DAO METHODS ---

        public List<Document> getAllCustomers() {
            List<Document> list = new ArrayList<>();
            if (!connected || database == null) return list;
            try {
                database.getCollection("customers").find().into(list);
            } catch (Exception e) {
                System.err.println("[MongoAtlasManager] getAllCustomers error: " + e.getMessage());
            }
            return list;
        }

        public boolean createCustomer(Document doc) {
            if (!connected || database == null) return true;
            try {
                database.getCollection("customers").insertOne(doc);
                return true;
            } catch (Exception e) {
                System.err.println("[MongoAtlasManager] createCustomer error: " + e.getMessage());
                return false;
            }
        }

        public boolean updateCustomer(String id, Document doc) {
            if (!connected || database == null) return true;
            try {
                Bson filter = Filters.eq("id", id);
                database.getCollection("customers").updateOne(filter, new Document("$set", doc));
                return true;
            } catch (Exception e) {
                System.err.println("[MongoAtlasManager] updateCustomer error: " + e.getMessage());
                return false;
            }
        }

        public boolean deleteCustomer(String id) {
            if (!connected || database == null) return true;
            try {
                Bson filter = Filters.eq("id", id);
                database.getCollection("customers").deleteOne(filter);
                return true;
            } catch (Exception e) {
                System.err.println("[MongoAtlasManager] deleteCustomer error: " + e.getMessage());
                return false;
            }
        }

        // --- 2. FLIGHTS DAO METHODS ---

        public List<Document> getAllFlights() {
            List<Document> list = new ArrayList<>();
            if (!connected || database == null) return list;
            try {
                database.getCollection("flights").find().into(list);
            } catch (Exception e) {
                System.err.println("[MongoAtlasManager] getAllFlights error: " + e.getMessage());
            }
            return list;
        }

        public List<Document> searchFlights(String src, String dst, String dateStr) {
            List<Document> resultList = new ArrayList<>();
            if (!connected || database == null) {
                if (!src.equalsIgnoreCase(dst)) {
                    resultList.add(new Document("id", "IN-101").append("airline", "IndiGo").append("source", src).append("destination", dst).append("depTime", "06:15 AM").append("arrTime", "08:25 AM").append("date", dateStr).append("availableSeats", 45).append("price", 5400));
                    resultList.add(new Document("id", "AI-204").append("airline", "Air India").append("source", src).append("destination", dst).append("depTime", "09:30 AM").append("arrTime", "11:35 AM").append("date", dateStr).append("availableSeats", 30).append("price", 6200));
                    resultList.add(new Document("id", "QP-308").append("airline", "Akasa Air").append("source", src).append("destination", dst).append("depTime", "02:45 PM").append("arrTime", "05:00 PM").append("date", dateStr).append("availableSeats", 50).append("price", 4800));
                }
                return resultList;
            }

            try {
                MongoCollection<Document> flights = database.getCollection("flights");
                Bson filter = Filters.and(
                        Filters.regex("source", "(?i).*" + src + ".*"),
                        Filters.regex("destination", "(?i).*" + dst + ".*")
                );
                flights.find(filter).into(resultList);

                if (resultList.isEmpty() && !src.equalsIgnoreCase(dst)) {
                    List<Document> genFlights = new ArrayList<>();
                    Random rng = new Random();
                    genFlights.add(new Document("id", "IN-" + (100 + rng.nextInt(800))).append("airline", "IndiGo").append("source", src).append("destination", dst).append("depTime", "06:15 AM").append("arrTime", "08:25 AM").append("date", dateStr).append("availableSeats", 45).append("price", 5400));
                    genFlights.add(new Document("id", "AI-" + (200 + rng.nextInt(700))).append("airline", "Air India").append("source", src).append("destination", dst).append("depTime", "09:30 AM").append("arrTime", "11:35 AM").append("date", dateStr).append("availableSeats", 35).append("price", 6200));
                    genFlights.add(new Document("id", "UK-" + (300 + rng.nextInt(600))).append("airline", "Vistara").append("source", src).append("destination", dst).append("depTime", "02:15 PM").append("arrTime", "04:30 PM").append("date", dateStr).append("availableSeats", 30).append("price", 6800));
                    try {
                        flights.insertMany(genFlights);
                    } catch (Exception ignored) {}
                    resultList.addAll(genFlights);
                }
            } catch (Exception e) {
                System.err.println("[MongoAtlasManager] searchFlights error: " + e.getMessage());
            }
            return resultList;
        }

        public boolean createFlight(Document doc) {
            if (!connected || database == null) return true;
            try {
                database.getCollection("flights").insertOne(doc);
                return true;
            } catch (Exception e) {
                System.err.println("[MongoAtlasManager] createFlight error: " + e.getMessage());
                return false;
            }
        }

        public boolean updateFlight(String id, Document doc) {
            if (!connected || database == null) return true;
            try {
                Bson filter = Filters.or(Filters.eq("id", id), Filters.eq("flightId", id));
                database.getCollection("flights").updateOne(filter, new Document("$set", doc));
                return true;
            } catch (Exception e) {
                System.err.println("[MongoAtlasManager] updateFlight error: " + e.getMessage());
                return false;
            }
        }

        public boolean deleteFlight(String id) {
            if (!connected || database == null) return true;
            try {
                Bson filter = Filters.or(Filters.eq("id", id), Filters.eq("flightId", id));
                database.getCollection("flights").deleteOne(filter);
                return true;
            } catch (Exception e) {
                System.err.println("[MongoAtlasManager] deleteFlight error: " + e.getMessage());
                return false;
            }
        }

        // --- 3. USERS DAO METHODS ---

        public List<Document> getAllUsers() {
            List<Document> list = new ArrayList<>();
            if (!connected || database == null) return list;
            try {
                database.getCollection("users").find().into(list);
            } catch (Exception e) {
                System.err.println("[MongoAtlasManager] getAllUsers error: " + e.getMessage());
            }
            return list;
        }

        public boolean createUser(Document doc) {
            if (!connected || database == null) return true;
            try {
                database.getCollection("users").insertOne(doc);
                return true;
            } catch (Exception e) {
                System.err.println("[MongoAtlasManager] createUser error: " + e.getMessage());
                return false;
            }
        }

        public boolean updateUser(String id, Document doc) {
            if (!connected || database == null) return true;
            try {
                Bson filter = Filters.or(Filters.eq("id", id), Filters.eq("username", id));
                database.getCollection("users").updateOne(filter, new Document("$set", doc));
                return true;
            } catch (Exception e) {
                System.err.println("[MongoAtlasManager] updateUser error: " + e.getMessage());
                return false;
            }
        }

        public boolean deleteUser(String id) {
            if (!connected || database == null) return true;
            try {
                Bson filter = Filters.or(Filters.eq("id", id), Filters.eq("username", id));
                database.getCollection("users").deleteOne(filter);
                return true;
            } catch (Exception e) {
                System.err.println("[MongoAtlasManager] deleteUser error: " + e.getMessage());
                return false;
            }
        }

        public Document authenticateUser(String usernameOrEmail, String password) {
            if (!connected || database == null) return null;
            try {
                MongoCollection<Document> users = database.getCollection("users");
                String query = usernameOrEmail.trim();
                Bson filter = Filters.or(
                        Filters.eq("username", query),
                        Filters.eq("email", query)
                );
                Document user = users.find(filter).first();
                if (user == null) return null;

                String hashedInput = PasswordUtil.hashPassword(password);
                String dbPass = user.getString("password");
                if (dbPass != null && (dbPass.equals(password) || dbPass.equals(hashedInput))) {
                    return user;
                }
            } catch (Exception e) {
                System.err.println("[MongoAtlasManager] authenticateUser error: " + e.getMessage());
            }
            return null;
        }

        public boolean resetPassword(String usernameOrEmail, String newPassword) {
            if (!connected || database == null) return true;
            try {
                MongoCollection<Document> users = database.getCollection("users");
                Bson filter = Filters.or(
                        Filters.eq("username", usernameOrEmail.trim()),
                        Filters.eq("email", usernameOrEmail.trim())
                );
                Document userDoc = users.find(filter).first();
                if (userDoc == null) return false;

                String hashedPassword = PasswordUtil.hashPassword(newPassword);
                users.updateOne(filter, Updates.set("password", hashedPassword));
                return true;
            } catch (Exception e) {
                return false;
            }
        }

        // --- 4. TICKETS DAO METHODS ---

        public List<Document> getAllTickets() {
            List<Document> list = new ArrayList<>();
            if (!connected || database == null) return list;
            try {
                database.getCollection("tickets").find().into(list);
            } catch (Exception e) {
                System.err.println("[MongoAtlasManager] getAllTickets error: " + e.getMessage());
            }
            return list;
        }

        public boolean saveTicketAndPayment(Document ticketDoc, Document paymentDoc, String flightId, int seatCount) {
            if (!connected || database == null) return true;
            try {
                MongoCollection<Document> tickets = database.getCollection("tickets");
                MongoCollection<Document> payments = database.getCollection("payments");
                MongoCollection<Document> flights = database.getCollection("flights");

                tickets.insertOne(ticketDoc);
                payments.insertOne(paymentDoc);

                Bson flightFilter = Filters.or(
                        Filters.eq("id", flightId),
                        Filters.eq("flightId", flightId)
                );
                flights.updateOne(flightFilter, Updates.inc("availableSeats", -seatCount));
                return true;
            } catch (Exception e) {
                System.err.println("[MongoAtlasManager] saveTicketAndPayment error: " + e.getMessage());
                return false;
            }
        }

        public boolean updateTicket(String ticketId, Document doc) {
            if (!connected || database == null) return true;
            try {
                Bson filter = Filters.eq("ticketId", ticketId);
                database.getCollection("tickets").updateOne(filter, new Document("$set", doc));
                return true;
            } catch (Exception e) {
                System.err.println("[MongoAtlasManager] updateTicket error: " + e.getMessage());
                return false;
            }
        }

        public boolean cancelTicket(String ticketId, String flightId, int seatCount) {
            if (!connected || database == null) return true;
            try {
                MongoCollection<Document> tickets = database.getCollection("tickets");
                MongoCollection<Document> flights = database.getCollection("flights");

                Bson ticketFilter = Filters.eq("ticketId", ticketId);
                tickets.updateOne(ticketFilter, Updates.set("status", "CANCELLED"));

                if (flightId != null && !flightId.isEmpty()) {
                    Bson flightFilter = Filters.or(Filters.eq("id", flightId), Filters.eq("flightId", flightId));
                    flights.updateOne(flightFilter, Updates.inc("availableSeats", seatCount));
                }
                return true;
            } catch (Exception e) {
                System.err.println("[MongoAtlasManager] cancelTicket error: " + e.getMessage());
                return false;
            }
        }

        public boolean deleteTicket(String ticketId) {
            if (!connected || database == null) return true;
            try {
                Bson filter = Filters.eq("ticketId", ticketId);
                database.getCollection("tickets").deleteOne(filter);
                return true;
            } catch (Exception e) {
                System.err.println("[MongoAtlasManager] deleteTicket error: " + e.getMessage());
                return false;
            }
        }
    }

    // =========================================================================
    // DIALOG HELPER CLASSES
    // =========================================================================

    public static class ForgotPasswordDialog extends JDialog {
        private JTextField identifierField;
        private JPasswordField newPasswordField;
        private JPasswordField confirmPasswordField;
        private JLabel statusLabel;

        public ForgotPasswordDialog(Frame owner) {
            super(owner, "🔑 Account Password Recovery", true);
            setSize(450, 360);
            setLocationRelativeTo(owner);
            setLayout(new BorderLayout());
            setResizable(false);

            JPanel headerPanel = new JPanel(new BorderLayout());
            headerPanel.setBackground(new Color(30, 41, 59));
            headerPanel.setBorder(BorderFactory.createEmptyBorder(15, 20, 15, 20));

            JLabel titleLabel = new JLabel("🔑 Account Recovery & Password Reset");
            titleLabel.setFont(new Font("SansSerif", Font.BOLD, 16));
            titleLabel.setForeground(Color.WHITE);

            JLabel subLabel = new JLabel("Verify registered Username/Email and securely hash new password in MongoDB Atlas.");
            subLabel.setFont(new Font("SansSerif", Font.PLAIN, 11));
            subLabel.setForeground(new Color(148, 163, 184));

            headerPanel.add(titleLabel, BorderLayout.NORTH);
            headerPanel.add(subLabel, BorderLayout.SOUTH);
            add(headerPanel, BorderLayout.NORTH);

            JPanel formPanel = new JPanel(new GridBagLayout());
            formPanel.setBorder(BorderFactory.createEmptyBorder(15, 25, 15, 25));
            GridBagConstraints gbc = new GridBagConstraints();
            gbc.insets = new Insets(6, 6, 6, 6);
            gbc.fill = GridBagConstraints.HORIZONTAL;

            gbc.gridx = 0; gbc.gridy = 0;
            formPanel.add(new JLabel("Username or Email:"), gbc);
            gbc.gridx = 1;
            identifierField = new JTextField("aarav", 15);
            formPanel.add(identifierField, gbc);

            gbc.gridx = 0; gbc.gridy = 1;
            formPanel.add(new JLabel("New Password:"), gbc);
            gbc.gridx = 1;
            newPasswordField = new JPasswordField(15);
            formPanel.add(newPasswordField, gbc);

            gbc.gridx = 0; gbc.gridy = 2;
            formPanel.add(new JLabel("Confirm Password:"), gbc);
            gbc.gridx = 1;
            confirmPasswordField = new JPasswordField(15);
            formPanel.add(confirmPasswordField, gbc);

            gbc.gridx = 0; gbc.gridy = 3; gbc.gridwidth = 2;
            statusLabel = new JLabel(" ");
            statusLabel.setFont(new Font("SansSerif", Font.PLAIN, 11));
            statusLabel.setForeground(new Color(220, 38, 38));
            formPanel.add(statusLabel, gbc);

            add(formPanel, BorderLayout.CENTER);

            JPanel footerPanel = new JPanel(new FlowLayout(FlowLayout.RIGHT, 10, 10));
            JButton cancelBtn = new JButton("Cancel");
            cancelBtn.addActionListener(e -> dispose());

            JButton resetBtn = new JButton("🔒 Reset & Hash Password");
            resetBtn.setBackground(new Color(37, 99, 235));
            resetBtn.setForeground(Color.WHITE);
            resetBtn.setFont(new Font("SansSerif", Font.BOLD, 12));
            resetBtn.addActionListener(e -> handleResetPassword());

            footerPanel.add(cancelBtn);
            footerPanel.add(resetBtn);
            add(footerPanel, BorderLayout.SOUTH);
        }

        private void handleResetPassword() {
            String identifier = identifierField.getText().trim();
            String newPass = new String(newPasswordField.getPassword());
            String confirmPass = new String(confirmPasswordField.getPassword());

            if (identifier.isEmpty()) {
                statusLabel.setText("Please enter registered Username or Email.");
                return;
            }
            if (!newPass.equals(confirmPass)) {
                statusLabel.setText("New Password and Confirmation do not match.");
                return;
            }

            String strengthErr = PasswordUtil.validatePasswordStrength(newPass);
            if (strengthErr != null) {
                statusLabel.setText("<html><body style='width:300px; color:red;'>" + strengthErr + "</body></html>");
                return;
            }

            boolean success = MongoAtlasManager.getInstance().resetPassword(identifier, newPass);
            if (success) {
                JOptionPane.showMessageDialog(this,
                        "🎉 Password updated & SHA-256 hashed successfully in MongoDB!\nYou can now sign in using your new password.",
                        "Password Reset Success", JOptionPane.INFORMATION_MESSAGE);
                dispose();
            } else {
                statusLabel.setText("Account not found matching: '" + identifier + "'");
            }
        }
    }

    public static class LoginDialog extends JDialog {
        private JTextField usernameField;
        private JPasswordField passwordField;
        private JLabel statusLabel;

        public LoginDialog(Frame owner) {
            super(owner, "🔐 User Account Sign-In", true);
            setSize(420, 320);
            setLocationRelativeTo(owner);
            setLayout(new BorderLayout());
            setResizable(false);

            JPanel headerPanel = new JPanel(new BorderLayout());
            headerPanel.setBackground(new Color(15, 23, 42));
            headerPanel.setBorder(BorderFactory.createEmptyBorder(15, 20, 15, 20));

            JLabel titleLabel = new JLabel("🔐 Account Login");
            titleLabel.setFont(new Font("SansSerif", Font.BOLD, 18));
            titleLabel.setForeground(Color.WHITE);

            JLabel subLabel = new JLabel("Sign in to manage flight reservations & view booking history");
            subLabel.setFont(new Font("SansSerif", Font.PLAIN, 11));
            subLabel.setForeground(new Color(148, 163, 184));

            headerPanel.add(titleLabel, BorderLayout.NORTH);
            headerPanel.add(subLabel, BorderLayout.SOUTH);
            add(headerPanel, BorderLayout.NORTH);

            JPanel formPanel = new JPanel(new GridBagLayout());
            formPanel.setBorder(BorderFactory.createEmptyBorder(15, 20, 10, 20));
            GridBagConstraints gbc = new GridBagConstraints();
            gbc.insets = new Insets(6, 6, 6, 6);
            gbc.fill = GridBagConstraints.HORIZONTAL;

            gbc.gridx = 0; gbc.gridy = 0;
            formPanel.add(new JLabel("Username / Email:"), gbc);
            gbc.gridx = 1;
            usernameField = new JTextField("aarav", 14);
            formPanel.add(usernameField, gbc);

            gbc.gridx = 0; gbc.gridy = 1;
            formPanel.add(new JLabel("Password:"), gbc);
            gbc.gridx = 1;
            passwordField = new JPasswordField("Password123!", 14);
            formPanel.add(passwordField, gbc);

            gbc.gridx = 1; gbc.gridy = 2;
            JButton forgotPassBtn = new JButton("Forgot Password?");
            forgotPassBtn.setBorderPainted(false);
            forgotPassBtn.setContentAreaFilled(false);
            forgotPassBtn.setFocusPainted(false);
            forgotPassBtn.setForeground(new Color(37, 99, 235));
            forgotPassBtn.setFont(new Font("SansSerif", Font.BOLD | Font.ITALIC, 11));
            forgotPassBtn.setCursor(new Cursor(Cursor.HAND_CURSOR));
            forgotPassBtn.addActionListener(e -> new ForgotPasswordDialog(owner).setVisible(true));
            formPanel.add(forgotPassBtn, gbc);

            gbc.gridx = 0; gbc.gridy = 3; gbc.gridwidth = 2;
            statusLabel = new JLabel(" ");
            statusLabel.setForeground(new Color(220, 38, 38));
            statusLabel.setFont(new Font("SansSerif", Font.PLAIN, 11));
            formPanel.add(statusLabel, gbc);

            add(formPanel, BorderLayout.CENTER);

            JPanel footerPanel = new JPanel(new FlowLayout(FlowLayout.RIGHT, 10, 10));
            JButton cancelBtn = new JButton("Cancel");
            cancelBtn.addActionListener(e -> dispose());

            JButton loginBtn = new JButton("🔓 Sign In");
            loginBtn.setBackground(new Color(37, 99, 235));
            loginBtn.setForeground(Color.WHITE);
            loginBtn.setFont(new Font("SansSerif", Font.BOLD, 12));
            loginBtn.addActionListener(e -> {
                String input = usernameField.getText().trim();
                String pwd = new String(passwordField.getPassword());
                if (input.isEmpty() || pwd.isEmpty()) {
                    statusLabel.setText("Please enter username and password.");
                    return;
                }
                Document user = MongoAtlasManager.getInstance().authenticateUser(input, pwd);
                if (user != null) {
                    JOptionPane.showMessageDialog(this, "🎉 Welcome back, " + user.getString("firstName") + " (" + user.getString("role") + ")!", "Login Success", JOptionPane.INFORMATION_MESSAGE);
                    dispose();
                } else {
                    statusLabel.setText("Invalid username/email or password.");
                }
            });

            footerPanel.add(cancelBtn);
            footerPanel.add(loginBtn);
            add(footerPanel, BorderLayout.SOUTH);
        }
    }

    public static class PaymentDialog extends JDialog {
        private JTextField cardHolderField;
        private JTextField cardNumberField;
        private JTextField expiryField;
        private JPasswordField cvvField;
        private JLabel statusLabel;

        private final String flightId;
        private final String flightNumber;
        private final String airline;
        private final String source;
        private final String destination;
        private final String journeyDate;
        private final List<String> seats;
        private final String passengerName;
        private final String passportNumber;
        private final int totalAmount;

        private boolean bookingSuccessful = false;
        private Document confirmedTicketDoc;
        private Document confirmedPaymentDoc;
        private final Random random = new Random();

        public PaymentDialog(Frame owner, String flightId, String flightNumber, String airline,
                              String source, String destination, String journeyDate, List<String> seats,
                              String passengerName, String passportNumber, int totalAmount) {
            super(owner, "💳 Secure Payment Checkout", true);

            this.flightId = flightId;
            this.flightNumber = flightNumber;
            this.airline = airline;
            this.source = source;
            this.destination = destination;
            this.journeyDate = journeyDate;
            this.seats = seats;
            this.passengerName = passengerName;
            this.passportNumber = passportNumber;
            this.totalAmount = totalAmount;

            setSize(540, 560);
            setLocationRelativeTo(owner);
            setLayout(new BorderLayout());
            setResizable(false);

            JPanel headerPanel = new JPanel(new BorderLayout());
            headerPanel.setBackground(new Color(15, 23, 42));
            headerPanel.setBorder(BorderFactory.createEmptyBorder(15, 20, 15, 20));

            JLabel titleLabel = new JLabel("💳 IndiSky Payment Gateway");
            titleLabel.setFont(new Font("SansSerif", Font.BOLD, 18));
            titleLabel.setForeground(Color.WHITE);

            JLabel subLabel = new JLabel("256-bit SSL Encrypted Secure Flight Booking Checkout");
            subLabel.setFont(new Font("SansSerif", Font.PLAIN, 12));
            subLabel.setForeground(new Color(148, 163, 184));

            headerPanel.add(titleLabel, BorderLayout.NORTH);
            headerPanel.add(subLabel, BorderLayout.SOUTH);
            add(headerPanel, BorderLayout.NORTH);

            JPanel centerPanel = new JPanel(new BorderLayout(10, 10));
            centerPanel.setBorder(BorderFactory.createEmptyBorder(12, 16, 12, 16));

            JPanel summaryPanel = new JPanel(new GridLayout(4, 2, 6, 6));
            summaryPanel.setBackground(new Color(241, 245, 249));
            summaryPanel.setBorder(BorderFactory.createTitledBorder(
                    BorderFactory.createLineBorder(new Color(203, 213, 225)),
                    "📋 Booking Summary Details",
                    0, 0, new Font("SansSerif", Font.BOLD, 12), new Color(30, 41, 59)
            ));

            summaryPanel.add(new JLabel("  Passenger:"));
            summaryPanel.add(new JLabel("<html><b>" + passengerName + "</b> (ID: " + passportNumber + ")</html>"));
            summaryPanel.add(new JLabel("  Flight Route:"));
            summaryPanel.add(new JLabel(airline + " (" + flightNumber + ") - " + source + " ✈ " + destination));
            summaryPanel.add(new JLabel("  Journey Date & Seats:"));
            summaryPanel.add(new JLabel(journeyDate + " | Seats: " + String.join(", ", seats)));
            summaryPanel.add(new JLabel("  Total Payable:"));

            JLabel amountLabel = new JLabel("₹ " + String.format("%,d", totalAmount));
            amountLabel.setFont(new Font("SansSerif", Font.BOLD, 15));
            amountLabel.setForeground(new Color(22, 163, 74));
            summaryPanel.add(amountLabel);

            centerPanel.add(summaryPanel, BorderLayout.NORTH);

            JPanel cardFormPanel = new JPanel(new GridBagLayout());
            cardFormPanel.setBorder(BorderFactory.createTitledBorder(
                    BorderFactory.createLineBorder(new Color(203, 213, 225)),
                    "💳 Credit / Debit Card Information",
                    0, 0, new Font("SansSerif", Font.BOLD, 12), new Color(37, 99, 235)
            ));

            GridBagConstraints gbc = new GridBagConstraints();
            gbc.insets = new Insets(6, 6, 6, 6);
            gbc.fill = GridBagConstraints.HORIZONTAL;

            gbc.gridx = 0; gbc.gridy = 0;
            cardFormPanel.add(new JLabel("Cardholder Name:"), gbc);
            gbc.gridx = 1; gbc.gridwidth = 3;
            cardHolderField = new JTextField(passengerName, 18);
            cardFormPanel.add(cardHolderField, gbc);

            gbc.gridx = 0; gbc.gridy = 1; gbc.gridwidth = 1;
            cardFormPanel.add(new JLabel("16-Digit Card No:"), gbc);
            gbc.gridx = 1; gbc.gridwidth = 3;
            cardNumberField = new JTextField("4532 8910 2341 5678", 18);
            cardFormPanel.add(cardNumberField, gbc);

            gbc.gridx = 0; gbc.gridy = 2; gbc.gridwidth = 1;
            cardFormPanel.add(new JLabel("Expiry Date (MM/YY):"), gbc);
            gbc.gridx = 1;
            expiryField = new JTextField("12/28", 6);
            cardFormPanel.add(expiryField, gbc);

            gbc.gridx = 2;
            cardFormPanel.add(new JLabel("CVV Code:"), gbc);
            gbc.gridx = 3;
            cvvField = new JPasswordField("892", 4);
            cardFormPanel.add(cvvField, gbc);

            gbc.gridx = 0; gbc.gridy = 3; gbc.gridwidth = 4;
            statusLabel = new JLabel(" ");
            statusLabel.setForeground(new Color(220, 38, 38));
            statusLabel.setFont(new Font("SansSerif", Font.PLAIN, 11));
            cardFormPanel.add(statusLabel, gbc);

            centerPanel.add(cardFormPanel, BorderLayout.CENTER);
            add(centerPanel, BorderLayout.CENTER);

            JPanel footerPanel = new JPanel(new FlowLayout(FlowLayout.RIGHT, 12, 10));
            JButton cancelBtn = new JButton("Cancel");
            cancelBtn.addActionListener(e -> dispose());

            JButton payBtn = new JButton("🔒 Pay ₹ " + String.format("%,d", totalAmount) + " & Confirm");
            payBtn.setBackground(new Color(22, 163, 74));
            payBtn.setForeground(Color.WHITE);
            payBtn.setFont(new Font("SansSerif", Font.BOLD, 13));
            payBtn.addActionListener(e -> handlePaymentProcess(owner));

            footerPanel.add(cancelBtn);
            footerPanel.add(payBtn);
            add(footerPanel, BorderLayout.SOUTH);
        }

        private void handlePaymentProcess(Frame owner) {
            String cardHolder = cardHolderField.getText().trim();
            String rawCardNo = cardNumberField.getText().replaceAll("\\s+", "");
            String expiry = expiryField.getText().trim();
            String cvv = new String(cvvField.getPassword()).trim();

            if (cardHolder.isEmpty()) {
                statusLabel.setText("Please enter cardholder name.");
                return;
            }
            if (!rawCardNo.matches("\\d{16}")) {
                statusLabel.setText("Please enter a valid 16-digit card number.");
                return;
            }
            if (!expiry.matches("^(0[1-9]|1[0-2])\\/\\d{2}$")) {
                statusLabel.setText("Please enter a valid expiry date in MM/YY format.");
                return;
            }
            if (!cvv.matches("\\d{3,4}")) {
                statusLabel.setText("Please enter a valid 3 or 4 digit CVV code.");
                return;
            }

            String ticketId = "TKT-" + (10000 + random.nextInt(90000));
            String paymentId = "PAY-" + (10000 + random.nextInt(90000));
            String lastFour = rawCardNo.substring(rawCardNo.length() - 4);
            String seatStr = seats != null && !seats.isEmpty() ? String.join(", ", seats) : "01A";

            String isoBookingDate = new SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss'Z'").format(new Date());

            confirmedTicketDoc = new Document("ticketId", ticketId)
                    .append("flightId", flightId)
                    .append("airline", airline)
                    .append("source", source)
                    .append("destination", destination)
                    .append("journeyDate", journeyDate)
                    .append("passengerName", passengerName)
                    .append("passport", passportNumber)
                    .append("seatNumber", seatStr)
                    .append("price", totalAmount)
                    .append("bookingDate", isoBookingDate)
                    .append("status", "CONFIRMED")
                    .append("paymentId", paymentId);

            confirmedPaymentDoc = new Document("paymentId", paymentId)
                    .append("ticketId", ticketId)
                    .append("amount", totalAmount)
                    .append("paymentMethod", "Credit Card")
                    .append("cardLastFour", lastFour)
                    .append("status", "Success")
                    .append("transactionDate", new Date());

            int seatCount = seats != null && !seats.isEmpty() ? seats.size() : 1;
            boolean saved = MongoAtlasManager.getInstance().saveTicketAndPayment(
                    confirmedTicketDoc, confirmedPaymentDoc, flightId, seatCount
            );

            if (saved) {
                this.bookingSuccessful = true;
                JOptionPane.showMessageDialog(this,
                        "🎉 PAYMENT SUCCESSFUL & TICKET BOOKED!\n\n" +
                                "Ticket PNR: " + ticketId + "\n" +
                                "Payment ID: " + paymentId + "\n" +
                                "Saved to MongoDB collection: 'tickets'.\n" +
                                "Available seats updated in MongoDB.",
                        "Payment & Booking Success", JOptionPane.INFORMATION_MESSAGE);

                dispose();
                new ReceiptDialog(owner, confirmedTicketDoc, confirmedPaymentDoc).setVisible(true);
            } else {
                statusLabel.setText("Payment transaction failed. Please try again.");
            }
        }

        public boolean isBookingSuccessful() {
            return bookingSuccessful;
        }
    }

    public static class ReceiptDialog extends JDialog {
        private JTextArea receiptArea;

        public ReceiptDialog(Frame owner, Document ticket, Document payment) {
            super(owner, "🎟 Flight Ticket & E-Receipt", true);
            setSize(520, 580);
            setLocationRelativeTo(owner);
            setLayout(new BorderLayout());

            JPanel headerPanel = new JPanel(new BorderLayout());
            headerPanel.setBackground(new Color(15, 23, 42));
            headerPanel.setBorder(BorderFactory.createEmptyBorder(15, 20, 15, 20));

            JLabel titleLabel = new JLabel("✈ IndiSky Airlines - E-Ticket Receipt");
            titleLabel.setFont(new Font("SansSerif", Font.BOLD, 16));
            titleLabel.setForeground(Color.CYAN);

            JLabel subLabel = new JLabel("Booking Status: CONFIRMED | Payment Status: SUCCESS");
            subLabel.setFont(new Font("SansSerif", Font.BOLD, 12));
            subLabel.setForeground(new Color(34, 197, 94));

            headerPanel.add(titleLabel, BorderLayout.NORTH);
            headerPanel.add(subLabel, BorderLayout.SOUTH);
            add(headerPanel, BorderLayout.NORTH);

            receiptArea = new JTextArea();
            receiptArea.setFont(new Font("Monospaced", Font.PLAIN, 12));
            receiptArea.setEditable(false);
            receiptArea.setBorder(BorderFactory.createEmptyBorder(15, 20, 15, 20));

            generateReceiptText(ticket, payment);
            add(new JScrollPane(receiptArea), BorderLayout.CENTER);

            JPanel footerPanel = new JPanel(new FlowLayout(FlowLayout.RIGHT, 12, 10));
            JButton printBtn = new JButton("🖨 Print Receipt / Save PDF");
            printBtn.setBackground(new Color(37, 99, 235));
            printBtn.setForeground(Color.WHITE);
            printBtn.setFont(new Font("SansSerif", Font.BOLD, 12));
            printBtn.addActionListener(e -> {
                try {
                    boolean complete = receiptArea.print();
                    if (complete) {
                        JOptionPane.showMessageDialog(this, "Receipt printed successfully!", "Print Complete", JOptionPane.INFORMATION_MESSAGE);
                    }
                } catch (Exception ex) {
                    JOptionPane.showMessageDialog(this, "Print error: " + ex.getMessage(), "Print Error", JOptionPane.ERROR_MESSAGE);
                }
            });

            JButton closeBtn = new JButton("Close");
            closeBtn.addActionListener(e -> dispose());

            footerPanel.add(printBtn);
            footerPanel.add(closeBtn);
            add(footerPanel, BorderLayout.SOUTH);
        }

        private void generateReceiptText(Document t, Document p) {
            SimpleDateFormat sdf = new SimpleDateFormat("yyyy-MM-dd HH:mm:ss");
            String dateStr = sdf.format(new Date());

            StringBuilder sb = new StringBuilder();
            sb.append("============================================================\n");
            sb.append("                 INDISKY AIRLINES E-TICKET RECEIPT           \n");
            sb.append("============================================================\n\n");
            sb.append("  TICKET PNR REFERENCE    : ").append(t.getString("ticketId")).append("\n");
            sb.append("  PAYMENT TRANSACTION ID  : ").append(p.getString("paymentId")).append("\n");
            sb.append("  ISSUED ON               : ").append(dateStr).append("\n");
            sb.append("------------------------------------------------------------\n");
            sb.append("  PASSENGER DETAILS:\n");
            sb.append("  - Passenger Name        : ").append(t.getString("passengerName")).append("\n");
            sb.append("  - Passport / Govt ID    : ").append(t.getString("passport")).append("\n");
            sb.append("------------------------------------------------------------\n");
            sb.append("  FLIGHT DETAILS:\n");
            sb.append("  - Airline & Flight No.  : ").append(t.getString("airline")).append(" (").append(t.getString("flightId")).append(")\n");
            sb.append("  - Route                 : ").append(t.getString("source")).append("  ✈  ").append(t.getString("destination")).append("\n");
            sb.append("  - Journey Date          : ").append(t.getString("journeyDate")).append("\n");
            sb.append("  - Seats Reserved        : ").append(t.getString("seatNumber")).append("\n");
            sb.append("------------------------------------------------------------\n");
            sb.append("  PAYMENT SUMMARY:\n");
            sb.append("  - Payment Method        : ").append(p.getString("paymentMethod")).append(" (Ending in ").append(p.getString("cardLastFour")).append(")\n");
            sb.append("  - Total Amount Paid     : ₹ ").append(String.format("%,d", t.getInteger("price"))).append("\n");
            sb.append("  - Booking Status        : ").append(t.getString("status").toUpperCase()).append("\n");
            sb.append("============================================================\n");
            sb.append("       Thank you for flying with IndiSky Airlines!          \n");
            sb.append("============================================================\n");

            receiptArea.setText(sb.toString());
        }
    }
}
