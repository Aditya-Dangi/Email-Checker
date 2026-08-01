const fs = require("fs");
const {
  Document,
  Packer,
  Paragraph,
  TextRun,
  AlignmentType,
  Table,
  TableRow,
  TableCell,
  WidthType,
  BorderStyle,
  ShadingType,
  PageBreak,
} = require("docx");

async function generateSpringBootNotes() {
  const blue = "1F4E78";
  const dark = "111111";
  const grey = "5B5B5B";
  const white = "FFFFFF";
  const light = "F5F7FA";

  const thinBorder = {
    top: { style: BorderStyle.SINGLE, size: 1, color: "D0D7DE" },
    bottom: { style: BorderStyle.SINGLE, size: 1, color: "D0D7DE" },
    left: { style: BorderStyle.SINGLE, size: 1, color: "D0D7DE" },
    right: { style: BorderStyle.SINGLE, size: 1, color: "D0D7DE" },
  };

  function h1(text) {
    return new Paragraph({
      children: [new TextRun({ text, bold: true, size: 34, color: blue })],
      spacing: { before: 320, after: 140 },
    });
  }

  function h2(text) {
    return new Paragraph({
      children: [new TextRun({ text, bold: true, size: 28, color: "2E2E2E" })],
      spacing: { before: 260, after: 120 },
    });
  }

  function para(text) {
    return new Paragraph({
      children: [new TextRun({ text, size: 22, color: dark })],
      spacing: { after: 110 },
    });
  }

  function bullet(text) {
    return new Paragraph({
      children: [new TextRun({ text: `- ${text}`, size: 22, color: dark })],
      indent: { left: 420 },
      spacing: { after: 80 },
    });
  }

  function makeTable(headers, rows) {
    const headerRow = new TableRow({
      tableHeader: true,
      children: headers.map(
        (head) =>
          new TableCell({
            borders: thinBorder,
            shading: { fill: blue, type: ShadingType.CLEAR },
            children: [
              new Paragraph({
                children: [new TextRun({ text: head, bold: true, size: 20, color: white })],
              }),
            ],
          })
      ),
    });

    const dataRows = rows.map(
      (row, idx) =>
        new TableRow({
          children: row.map(
            (value) =>
              new TableCell({
                borders: thinBorder,
                shading: idx % 2 === 1 ? { fill: light, type: ShadingType.CLEAR } : undefined,
                children: [
                  new Paragraph({
                    children: [new TextRun({ text: value, size: 20, color: dark })],
                  }),
                ],
              })
          ),
        })
    );

    return new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [headerRow, ...dataRows],
    });
  }

  function figure(title, lines) {
    return [
      new Paragraph({
        children: [new TextRun({ text: title, bold: true, italics: true, size: 20, color: grey })],
        alignment: AlignmentType.CENTER,
        spacing: { before: 160, after: 80 },
      }),
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: [
          new TableRow({
            children: [
              new TableCell({
                borders: thinBorder,
                shading: { fill: "F9FAFB", type: ShadingType.CLEAR },
                children: lines.map(
                  (line) =>
                    new Paragraph({
                      children: [new TextRun({ text: line, font: "Consolas", size: 19, color: dark })],
                      spacing: { after: 40 },
                    })
                ),
              }),
            ],
          }),
        ],
      }),
      new Paragraph({
        children: [new TextRun({ text: " ", size: 4 })],
        spacing: { after: 90 },
      }),
    ];
  }

  const doc = new Document({
    styles: {
      default: {
        document: {
          run: { font: "Segoe UI", size: 22 },
        },
      },
    },
    sections: [
      {
        children: [
          new Paragraph({ spacing: { before: 1300 } }),
          new Paragraph({
            children: [new TextRun({ text: "Spring Boot Notes", bold: true, size: 58, color: blue })],
            alignment: AlignmentType.CENTER,
            spacing: { after: 160 },
          }),
          new Paragraph({
            children: [new TextRun({ text: "Beginner Software Engineer Edition", size: 28, color: grey })],
            alignment: AlignmentType.CENTER,
            spacing: { after: 120 },
          }),
          new Paragraph({
            children: [new TextRun({ text: "With Diagrams and Figures", size: 24, color: grey })],
            alignment: AlignmentType.CENTER,
            spacing: { after: 1000 },
          }),

          h1("How to use these notes"),
          bullet("Read section 1 to 4 first to build the mental model."),
          bullet("Then practice by creating one REST API from section 5."),
          bullet("Use the deployment checklist in section 10 before shipping."),

          new Paragraph({ children: [new PageBreak()] }),

          h1("1. What is Spring Boot?"),
          para(
            "Spring Boot is a framework that helps you build Java backend applications quickly with sensible defaults."
          ),
          para(
            "It sits on top of the Spring ecosystem and removes boilerplate setup so you can focus on business logic."
          ),
          bullet("Embedded server: Run app with one command, no external Tomcat setup needed."),
          bullet("Auto-configuration: Spring configures many beans based on dependencies."),
          bullet("Starter dependencies: Add grouped dependencies using spring-boot-starter-*."),
          bullet("Production-ready: Health checks, metrics, and externalized config are built in."),

          h2("When to choose Spring Boot"),
          bullet("Building REST APIs or microservices in Java."),
          bullet("Need fast setup, common best practices, and enterprise-friendly tooling."),
          bullet("Need integration with databases, messaging, security, and cloud deployment."),

          h1("2. Core Building Blocks"),
          makeTable(
            ["Concept", "Why it matters", "Beginner takeaway"],
            [
              [
                "@SpringBootApplication",
                "Entry point annotation that enables auto config and component scanning",
                "Put this on your main class",
              ],
              [
                "@RestController",
                "Marks class as API controller returning JSON",
                "Use this for HTTP endpoints",
              ],
              [
                "@Service",
                "Business logic layer",
                "Keep logic out of controller",
              ],
              [
                "@Repository",
                "Data access layer",
                "Use for DB interaction via Spring Data JPA",
              ],
              [
                "application.properties",
                "Central configuration file",
                "Put DB URL, ports, profile settings here",
              ],
            ]
          ),

          h1("3. Architecture mental model"),
          para("Think in layers: Controller -> Service -> Repository -> Database."),
          ...figure("Figure 1: Typical Spring Boot Layered Architecture", [
            "+--------------------------+",
            "|      Client (Postman)    |",
            "+------------+-------------+",
            "             | HTTP",
            "             v",
            "+--------------------------+",
            "|  Controller (@Rest...)   |",
            "+------------+-------------+",
            "             | method call",
            "             v",
            "+--------------------------+",
            "|      Service (@Service)  |",
            "+------------+-------------+",
            "             | query/save",
            "             v",
            "+--------------------------+",
            "| Repository (@Repository) |",
            "+------------+-------------+",
            "             | JDBC/JPA",
            "             v",
            "+--------------------------+",
            "|       MySQL/Postgres     |",
            "+--------------------------+",
          ]),

          ...figure("Figure 2: Request and Response Lifecycle", [
            "Client Request",
            "   |",
            "   v",
            "DispatcherServlet",
            "   |",
            "   +--> Controller -> Service -> Repository -> DB",
            "   |                                   |",
            "   +<----------- JSON Response <-------+",
            "",
            "Tip: Validate request in controller, apply business rules in service.",
          ]),

          h1("4. Project setup (quick start)"),
          bullet("Install Java 17+ and Maven or Gradle."),
          bullet("Generate project from start.spring.io."),
          bullet("Select dependencies: Spring Web, Spring Data JPA, Lombok, H2/MySQL driver."),
          bullet("Open project in IntelliJ or VS Code and run the main class."),

          h2("Suggested folder structure"),
          ...figure("Figure 3: Beginner-friendly project tree", [
            "src/main/java/com/example/demo",
            "|-- DemoApplication.java",
            "|-- controller",
            "|   `-- UserController.java",
            "|-- service",
            "|   `-- UserService.java",
            "|-- repository",
            "|   `-- UserRepository.java",
            "|-- entity",
            "|   `-- User.java",
            "`-- dto",
            "    `-- UserResponse.java",
          ]),

          h1("5. Building your first REST API"),
          para("Start with a simple User API and grow incrementally."),
          bullet("Step 1: Create User entity with id, name, and email."),
          bullet("Step 2: Create UserRepository extending JpaRepository<User, Long>."),
          bullet("Step 3: Create UserService with create/get/list methods."),
          bullet("Step 4: Create UserController with GET /users and POST /users."),
          bullet("Step 5: Run app and test endpoints using Postman."),

          h2("Example endpoint design"),
          makeTable(
            ["Method", "Endpoint", "Purpose", "Response"],
            [
              ["GET", "/api/users", "Get all users", "200 + JSON array"],
              ["GET", "/api/users/{id}", "Get one user", "200 or 404"],
              ["POST", "/api/users", "Create user", "201 + created user"],
              ["PUT", "/api/users/{id}", "Update user", "200 + updated user"],
              ["DELETE", "/api/users/{id}", "Delete user", "204"],
            ]
          ),

          h1("6. Configuration and profiles"),
          para(
            "Use external configuration so code stays the same across local, test, and production environments."
          ),
          bullet("application.properties: common config."),
          bullet("application-dev.properties: development DB and debug settings."),
          bullet("application-prod.properties: production-safe settings."),
          bullet("Activate profile with: spring.profiles.active=dev"),

          ...figure("Figure 4: Config loading order (simplified)", [
            "Command line args",
            "      >",
            "Environment variables",
            "      >",
            "application-{profile}.properties",
            "      >",
            "application.properties",
          ]),

          h1("7. Data access with Spring Data JPA"),
          bullet("JpaRepository gives CRUD methods out of the box."),
          bullet("Use derived query methods like findByEmail(String email)."),
          bullet("Use @Transactional for write operations spanning multiple DB calls."),
          bullet("Keep entities clean and avoid exposing them directly to API when possible."),

          h1("8. Error handling and validation"),
          bullet("Use @Valid on request DTOs for input validation."),
          bullet("Use @ControllerAdvice + @ExceptionHandler for global error handling."),
          bullet("Return consistent error response shape (code, message, timestamp)."),
          bullet("Avoid leaking stack traces to clients in production."),

          h1("9. Testing basics"),
          bullet("Unit test services with JUnit + Mockito."),
          bullet("Integration test APIs with @SpringBootTest and MockMvc/TestRestTemplate."),
          bullet("Use H2 for test database when possible."),
          bullet("Start with one happy-path and one failure-path test per endpoint."),

          h1("10. Deployment checklist"),
          bullet("Set production profile and secure secrets via environment variables."),
          bullet("Enable Actuator health endpoints."),
          bullet("Configure logging level and request timeout."),
          bullet("Containerize with Docker if deploying to cloud/Kubernetes."),
          bullet("Monitor CPU, memory, and endpoint latency after release."),

          h1("11. 30-day learning roadmap"),
          makeTable(
            ["Week", "Focus", "Output"],
            [
              ["Week 1", "Spring Boot basics + REST", "Working CRUD API"],
              ["Week 2", "JPA relationships + validation", "User + Order APIs"],
              ["Week 3", "Security + JWT", "Protected endpoints"],
              ["Week 4", "Testing + deployment", "Production-ready demo service"],
            ]
          ),

          h1("12. Final note"),
          para(
            "Spring Boot becomes easy when you separate concerns and practice one feature at a time: endpoint, service logic, data access, validation, and tests."
          ),
          para(
            "Build small projects consistently and your understanding will compound quickly."
          ),
        ],
      },
    ],
  });

  const outputFile = "SpringBoot_Beginner_Notes_with_Diagrams.docx";
  const buffer = await Packer.toBuffer(doc);
  fs.writeFileSync(outputFile, buffer);
  console.log(`Documentation generated: ${outputFile}`);
}

generateSpringBootNotes().catch((error) => {
  console.error("Failed to generate Spring Boot notes:", error);
  process.exitCode = 1;
});
